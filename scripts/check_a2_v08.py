# -*- coding: utf-8 -*-
with open(r'E:\0\Work\Website\The General Website\Endoora\apps\web\lib\aef-curriculum.ts', 'r', encoding='utf-8') as f:
    text = f.read()

s_marker = '  {\n    "id": "a2-v08",'
e_marker = '  {\n    "id": "a2-v09",'

s_idx = text.find(s_marker)
e_idx = text.find(e_marker, s_idx)

print(f"s_idx: {s_idx}, e_idx: {e_idx}")
if s_idx != -1:
    block = text[s_idx:e_idx] if e_idx != -1 else text[s_idx:s_idx+15000]
    q_idx = block.find('"questions": {')
    header_part = block[:q_idx] if q_idx != -1 else block[:4000]
    with open(r'E:\0\Work\Website\The General Website\Endoora\scripts\a2_v08_info.txt', 'w', encoding='utf-8') as out:
        out.write(header_part)
    print("Written a2_v08_info.txt successfully, q_idx:", q_idx)
