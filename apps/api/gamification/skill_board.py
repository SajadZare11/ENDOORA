"""Rank on PostgreSQL. Share numeric results briefly, never cache displayed profiles."""
from time import sleep
from uuid import uuid4

from django.conf import settings
from django.core.cache import cache
from django.db import connections, transaction
from django.db.models.signals import post_delete, post_save
from django.dispatch import receiver
from redis.exceptions import RedisError

from .models import LearnerPrivacySettings, SkillGameRound

SHARDS = 64
TTL = 8
EPOCH = "skills:board:v2:epoch"


def shared():
    return settings.CACHES["default"]["BACKEND"] == "django.core.cache.backends.redis.RedisCache"


@receiver(post_save, sender=SkillGameRound)
@receiver(post_delete, sender=SkillGameRound)
@receiver(post_save, sender=LearnerPrivacySettings)
@receiver(post_delete, sender=LearnerPrivacySettings)
@receiver(post_save, sender=settings.AUTH_USER_MODEL)
def board_changed(sender, using, update_fields=None, **kwargs):
    if sender not in (SkillGameRound, LearnerPrivacySettings) and update_fields and "is_active" not in update_fields:
        return
    if not shared():
        return

    def invalidate():
        try:
            cache.set(EPOCH, uuid4().hex, timeout=None)
        except RedisError:
            pass  # The short snapshot TTL is a fallback, and a committed score stays committed.

    transaction.on_commit(invalidate, using=using)


def shard_for(learner):
    # UUID text is returned by PostgreSQL and can be reused for the profile lookup.
    return str(int(learner[-2:], 16) % SHARDS)


def ranked_rows(connection, sql, params, uid, key, skills, view):
    tabs = (*skills, "global") if view == "all" else (view, "global")
    ranks_only = view == "ranks"

    def compute():
        with connection.cursor() as cursor:
            cursor.execute(sql, params)
            return cursor.fetchall()

    def personal(rows):
        if ranks_only:
            return [r for r in rows if r[0] == uid]
        return [r for r in rows if r[1] in tabs and (r[5] <= 50 or r[0] == uid)]

    if not shared() or connection.in_atomic_block:
        return personal(compute())
    rows = None
    try:
        version = cache.get_or_set(EPOCH, lambda: uuid4().hex, timeout=None)
        prefix = f"skills:board:v2:{version}:{key}:"
        shard = prefix + shard_for(uid)
        tops = [] if ranks_only else [prefix + name for name in tabs]
        # One builder per version and period. Never wait indefinitely for a failed worker.
        for delay in (0, .025, .05, .075, .1, .15, .2, .3, .4):
            if delay:
                sleep(delay)
            data = cache.get_many([shard, *tops])
            if shard in data and all(k in data for k in tops):
                mine = data[shard].get(uid, [])
                if ranks_only:
                    return mine
                return ([row for k in tops for row in data[k]]
                        + [r for r in mine if r[1] in tabs and r[5] > 50])
            if not delay and cache.add(prefix + "building", 1, timeout=2):
                break
        rows = compute()
        parts = {prefix + str(i): {} for i in range(SHARDS)}
        parts.update({prefix + name: [] for name in (*skills, "global")})
        for row in rows:
            learner = row[0]
            if row[5] <= 50:
                parts[prefix + row[1]].append(row)
            parts[prefix + shard_for(learner)].setdefault(learner, []).append(row)
        cache.set_many(parts, timeout=TTL)
    except RedisError:
        if rows is None:
            rows = compute()
    return personal(rows)


def postgres_boards(alias, uid, level, start, end, by_stage, weights, skills, avatars, view="all"):
    connection = connections[alias]
    if connection.vendor != "postgresql":
        return None
    # The time and streak rules match the portable ranking implementation.
    sql = """
        WITH eligible AS (
            SELECT r.learner_id, r.cefr, r.skill, r.stage, r.day, r.score, r.seconds, r.streak, r.xp
            FROM gamification_skillgameround r
            JOIN accounts_user u ON u.id = r.learner_id AND u.is_active
            JOIN gamification_learnerprivacysettings p
                ON p.learner_id = r.learner_id AND p.is_leaderboard_visible
            WHERE r.ranked AND (%(all)s OR r.day BETWEEN %(start)s AND %(end)s)
        ), best AS (
            SELECT learner_id, skill, MAX(score) AS points, MIN(seconds) AS fastest, MAX(streak) AS streak,
                CASE WHEN %(all)s THEN (%(weights)s::int[])[MIN(stage)] ELSE 10 END AS weight
            FROM eligible WHERE cefr = %(level)s
            GROUP BY learner_id, skill, CASE WHEN %(all)s THEN stage END,
                     CASE WHEN NOT %(all)s THEN day END
        ), totals AS (
            SELECT learner_id, skill, SUM((points::bigint * weight + 5) / 10) AS score,
                   MIN(NULLIF(fastest, 0)) AS seconds, MAX(streak) AS streak
            FROM best GROUP BY learner_id, skill
            UNION ALL
            SELECT learner_id, 'global', SUM(xp), NULL, 0
            FROM eligible GROUP BY learner_id HAVING SUM(xp) > 0
        ), positions AS (
            SELECT *, ROW_NUMBER() OVER ordering AS pos, FIRST_VALUE(score) OVER ordering AS leader
            FROM totals
            WINDOW ordering AS (
                PARTITION BY skill ORDER BY
                CASE WHEN skill = 'grammar' THEN streak END DESC,
                CASE WHEN skill = 'grammar' OR (skill = 'vocabulary' AND %(timed)s) THEN seconds END,
                score DESC, seconds, learner_id
            )
        )
        SELECT learner_id::text, skill, score::bigint, seconds, streak, pos, leader::bigint
        FROM positions ORDER BY skill, pos
    """
    boards = {skill: {"entries": [], "userRank": 0, "pointsToLeader": 0} for skill in (*skills, "global")}
    params = dict(level=level, start=start, end=end, all=by_stage,
                  weights=list(weights), timed=level in ("C1", "C2"))
    uid = str(uid)
    rows = ranked_rows(connection, sql, params, uid, f"{level}:{start}:{end}:{int(by_stage)}", skills, view)
    if not rows:
        return boards
    if view == "ranks":
        visible = LearnerPrivacySettings.objects.using(alias).filter(
            learner_id=uid, learner__is_active=True, is_leaderboard_visible=True,
        ).exists()
        if visible:
            for _, skill, score, _, _, pos, leader in rows:
                boards[skill].update(userRank=pos, pointsToLeader=max(0, leader - score))
        return boards
    # Check visibility and activity again on every hit. Bind one PostgreSQL array
    # literal of server-generated UUIDs to avoid per-row UUID adaptation and parsing.
    with connection.cursor() as cursor:
        cursor.execute("""
            SELECT p.learner_id::text, p.pseudonym, s.data->>'avatar'
            FROM gamification_learnerprivacysettings p
            JOIN accounts_user u ON u.id = p.learner_id AND u.is_active
            LEFT JOIN gamification_skillgamestate s ON s.learner_id = p.learner_id
            WHERE p.is_leaderboard_visible AND p.learner_id = ANY(%s::uuid[])
        """, ["{" + ",".join({row[0] for row in rows}) + "}"])
        profiles = {learner: (name, avatar) for learner, name, avatar in cursor}
    for learner, skill, score, seconds, streak, pos, leader in rows:
        if learner not in profiles:
            continue
        name, avatar = profiles[learner]
        mine = learner == uid
        board = boards[skill]
        if mine:
            board["userRank"] = pos
            board["pointsToLeader"] = max(0, leader - score)
        row = {"id": str(pos), "rank": pos, "score": score, "bestStreak": streak,
               "isCurrentUser": mine, "name": name, "avatar": avatar if avatar in avatars else avatars[0]}
        if seconds:
            row["bestTimeSeconds"] = seconds
        board["entries"].append(row)
    return boards
