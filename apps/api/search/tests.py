import uuid
from django.contrib.auth import get_user_model
from django.test import TestCase

from search.models import SearchDocument, SearchQueryLog, RecentSearch, SearchContentType, SearchVisibility
from search.normalizer import normalize_text, tokenize, normalize_persian_text
from search.services import SearchService, SearchIndexingService

User = get_user_model()


class SearchNormalizerTests(TestCase):
    def test_persian_character_normalization(self):
        # Arabic Yeh (\u064A) -> Persian Yeh (\u06CC)
        # Arabic Kaf (\u0643) -> Persian Kaf (\u06A9)
        arabic_text = "كتاب يادگيري"
        normalized = normalize_text(arabic_text)
        self.assertEqual(normalized, "کتاب یادگیری")

    def test_diacritics_removal(self):
        # Text with harakat (َ ُ ِ) and tanwin
        vocalized_text = "کِتَابٌ آموزِشِ زَبان"
        normalized = normalize_text(vocalized_text)
        self.assertEqual(normalized, "کتاب اموزش زبان")

    def test_zwnj_normalization(self):
        # Half space
        zwnj_text = "می\u200cخواهم یاد\u200cبگیرم"
        tokens = tokenize(zwnj_text)
        self.assertIn("خواهم", tokens)
        self.assertIn("بگیرم", tokens)

    def test_english_case_folding(self):
        mixed_en = "IELTS Academic Writing Task 2"
        normalized = normalize_text(mixed_en)
        self.assertIn("ielts", normalized)
        self.assertIn("writing", normalized)


class SearchPermissionTests(TestCase):
    def setUp(self):
        self.user1 = User.objects.create_user(email="user1@example.com", password="password123")
        self.user2 = User.objects.create_user(email="user2@example.com", password="password123")

        # Public Course Document
        self.public_doc = SearchDocument.objects.create(
            title="دوره جامع آیلتس آکادمیک",
            content="آمادگی کامل برای مهارت‌های ریدینگ و رایتینگ آیلتس",
            content_type=SearchContentType.COURSE,
            visibility=SearchVisibility.PUBLIC,
            target_id="ielts-prep",
            target_url="/courses/ielts-prep",
            popularity_score=10,
        )

        # Private Assignment belonging to user1
        self.private_doc = SearchDocument.objects.create(
            title="تکلیف نگارش رایتینگ تسک ۱",
            content="تمرین توصیف نمودار خطی روند آمار",
            content_type=SearchContentType.ASSIGNMENT,
            visibility=SearchVisibility.PRIVATE_OWNER,
            owner_id=self.user1.id,
            target_id=str(uuid.uuid4()),
            target_url="/assignments/123",
            popularity_score=0,
        )

    def test_empty_search_api_returns_paged_public_results(self):
        for term in ("", "   "):
            with self.subTest(term=term):
                response = self.client.get("/api/search/", {"q": term, "page_size": 1})
                self.assertEqual(response.status_code, 200)
                data = response.json()
                self.assertEqual(data["normalized_query"], "")
                self.assertEqual(data["total_count"], 1)
                self.assertEqual([row["id"] for row in data["results"]], [str(self.public_doc.id)])

        next_page = self.client.get("/api/search/", {"page": 2, "page_size": 1})
        self.assertEqual(next_page.status_code, 200)
        self.assertEqual(next_page.json()["results"], [])
        self.assertFalse(SearchQueryLog.objects.exists())

    def test_anonymous_cannot_see_private_document(self):
        # Anonymous search for "رایتینگ"
        res = SearchService.search(query="رایتینگ", user=None)
        results = res["results"]
        result_ids = [str(r.id) for r in results]

        self.assertIn(str(self.public_doc.id), result_ids)
        self.assertNotIn(str(self.private_doc.id), result_ids)

    def test_owner_can_see_own_private_document(self):
        # Owner searches for "رایتینگ"
        res = SearchService.search(query="رایتینگ", user=self.user1)
        results = res["results"]
        result_ids = [str(r.id) for r in results]

        self.assertIn(str(self.public_doc.id), result_ids)
        self.assertIn(str(self.private_doc.id), result_ids)

    def test_other_user_cannot_see_private_document(self):
        # User 2 searches for "رایتینگ"
        res = SearchService.search(query="رایتینگ", user=self.user2)
        results = res["results"]
        result_ids = [str(r.id) for r in results]

        self.assertIn(str(self.public_doc.id), result_ids)
        self.assertNotIn(str(self.private_doc.id), result_ids)

    def test_raw_private_message_indexing_is_prevented(self):
        with self.assertRaises(ValueError):
            SearchIndexingService.index_private_message("chat-msg-1", "secret")


class SearchQueryLogTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(email="searcher@example.com", password="password123")
        SearchDocument.objects.create(
            title="دوره گرامر پیشرفته",
            content="بررسی ساختارهای شرطی و مجهول",
            content_type=SearchContentType.COURSE,
            visibility=SearchVisibility.PUBLIC,
            target_id="grammar-adv",
            target_url="/courses/grammar-adv",
        )

    def test_zero_result_query_is_logged(self):
        res = SearchService.search(query="واژه_کاملا_ناموجود_در_دیتابیس_۱۲۳", user=self.user)
        self.assertTrue(res["is_zero_result"])
        self.assertEqual(res["total_count"], 0)

        # Verify log entry
        log = SearchQueryLog.objects.filter(query="واژه_کاملا_ناموجود_در_دیتابیس_۱۲۳").first()
        self.assertIsNotNone(log)
        self.assertTrue(log.is_zero_result)
        self.assertEqual(log.results_count, 0)
        self.assertEqual(log.user, self.user)

    def test_recent_searches_saved_for_authenticated_user(self):
        SearchService.search(query="گرامر", user=self.user)
        recent = SearchService.get_recent_searches(self.user)
        self.assertIn("گرامر", recent)

        # Clear history
        SearchService.clear_recent_searches(self.user)
        self.assertEqual(SearchService.get_recent_searches(self.user), [])

    def test_persian_arabic_query_variant_finds_document(self):
        # Query with Arabic Kaf and Yeh: "گِرامَر كِتاب" vs "گرامر"
        res = SearchService.search(query="گرَامَر", user=None)
        self.assertGreaterEqual(res["total_count"], 1)
        self.assertEqual(res["results"][0].target_id, "grammar-adv")


class HybridSearchEngineTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(email="hybrid_search@example.com", password="password123")
        self.grammar_doc = SearchDocument.objects.create(
            title="دوره گرامر پیشرفته انگلیسی",
            content="بررسی کامل ساختارهای شرطی، مجهول و جملات پیرو در آزمون آیلتس",
            content_type=SearchContentType.COURSE,
            visibility=SearchVisibility.PUBLIC,
            target_id="grammar-passive-course",
            target_url="/courses/grammar-passive",
            tags=["grammar", "ielts", "شرطی", "مجهول"],
            popularity_score=5,
        )
        self.phonetics_doc = SearchDocument.objects.create(
            title="Contrast: /θ/ vs /s/ Voiceless Dental Fricative",
            content="Master English th pronunciation by placing your tongue gently between your teeth.",
            content_type=SearchContentType.COURSE,
            visibility=SearchVisibility.PUBLIC,
            target_id="phonetics-th-drill",
            target_url="/pronunciation/min_th_s_1",
            tags=["pronunciation", "phonetics", "th"],
            popularity_score=4,
        )
        self.body_only_doc = SearchDocument.objects.create(
            title="راهنمای ثبت‌نام کلاس‌های آنلاین",
            content="در این راهنما درباره زمان‌بندی کلاس‌ها و کمی درباره گرامر صحبت می‌شود.",
            content_type=SearchContentType.FAQ,
            visibility=SearchVisibility.PUBLIC,
            target_id="faq-enroll",
            target_url="/support#faq-1",
            popularity_score=50,
        )

    def test_bm25_ranks_title_match_above_high_popularity_body_mention(self):
        res = SearchService.search(query="گرامر", user=None)
        self.assertGreaterEqual(res["total_count"], 2)
        self.assertEqual(res["results"][0].target_id, "grammar-passive-course")

    def test_fuzzy_matching_recovers_persian_and_english_typos(self):
        # English typo: "pronunciaton" (missing 'i') -> finds phonetics drill
        res_en = SearchService.search(query="pronunciaton", user=None)
        self.assertGreaterEqual(res_en["total_count"], 1)
        self.assertIn("phonetics-th-drill", [d.target_id for d in res_en["results"]])

        # Persian typo: "ایلتتس" (extra 'ت') -> finds IELTS grammar course
        res_fa = SearchService.search(query="ایلتتس", user=None)
        self.assertGreaterEqual(res_fa["total_count"], 1)
        self.assertIn("grammar-passive-course", [d.target_id for d in res_fa["results"]])

    def test_cross_lingual_semantic_retrieval_when_model_cached(self):
        from search.local_rank import _resolve_search_model_dir

        if not _resolve_search_model_dir():
            self.skipTest("Multilingual ONNX search model not cached locally.")

        # English query -> Persian document with ZERO overlapping literal tokens
        res_en_to_fa = SearchService.search(query="passive voice and conditional sentences", user=None)
        self.assertGreaterEqual(res_en_to_fa["total_count"], 1)
        self.assertEqual(res_en_to_fa["results"][0].target_id, "grammar-passive-course")
        self.assertEqual(res_en_to_fa["ranking_engine"]["mode"], "hybrid_bm25_fuzzy_semantic_rrf")

        # Persian query -> English phonetics document
        res_fa_to_en = SearchService.search(query="تلفظ صدای th بین دندان‌ها", user=None)
        self.assertGreaterEqual(res_fa_to_en["total_count"], 1)
        self.assertEqual(res_fa_to_en["results"][0].target_id, "phonetics-th-drill")
