너는 해양생물학 리서처야. 내가 만드는 "아스키 아트로 렌더링한 심해 탐방 웹사이트"(스크롤 = 수심, 수면 0m ~ 마리아나 해구 바닥 약 10,935m)에 들어갈 생물을 조사해줘. 결과는 코드에 바로 넣을 수 있는 JSON으로 줘.

## 1. 이미 사이트에 있는 생물 (제외할 것)
아래 생물은 이미 조사·구현했으니 **새 목록에 넣지 마.** 같은 종의 다른 이름도 제외해.
- 정어리 떼 — Sardinops melanostictus (140m)
- 샛비늘치 — Myctophidae (520m)
- 대왕오징어 — Architeuthis dux (720m)
- 향유고래 — Physeter macrocephalus (980m)
- 심해 해파리 — Scyphozoa (1,250m)
- 심해아귀 — Melanocetus johnsonii (2,100m)
- 관해파리 — Siphonophorae (2,300–3,200m)
- 덤보문어 — Grimpoteuthis (5,800m)
- 마리아나꼼치 — Pseudoliparis swirei (8,000m)
- 고래 낙하(whale fall) — 이벤트 구간으로 이미 있음

## 2. 새로 뽑을 생물: 총 35~40종
수심대별 배분 (기존 생물 제외 후 기준):
| 수심대 | zone 값 | 범위 | 종 수 |
|---|---|---|---|
| 표층 | epipelagic | 0–200m | 7–8 |
| 중층 | mesopelagic | 200–1,000m | 9–10 |
| 점심해층 | bathypelagic | 1,000–4,000m | 10–11 |
| 심해저층 | abyssopelagic | 4,000–6,000m | 5–6 |
| 초심해층 | hadal | 6,000m–바닥 | 4–5 |

### 선정 기준
- **실제로 관찰·기록된 종만.** 전설, 추정종, 멸종종 금지.
- **옆모습 실루엣이 서로 겹치지 않을 것.** 글자(아스키)로 그렸을 때 한눈에 구별돼야 해. 비슷하게 생긴 종이 여럿이면 가장 대표적인 하나만.
- **분류군을 고르게 섞을 것**: 어류, 두족류, 자포동물(해파리 등), 빗해파리, 갑각류, 극피동물, 포유류, 파충류, 다모류, 피낭동물 등.
- **유명한 종과 낯설지만 신기한 종을 섞을 것.** 대략 유명 40% / 신기 60%.
- 수심대 안에서도 수심이 한쪽에 몰리지 않게 퍼뜨릴 것.
- 군집으로 보여주면 좋은 종(떼 짓는 물고기, 크릴 등)은 2~3종 정도 포함.

## 3. 생물마다 채울 정보 (JSON 스키마)
```json
{
  "id": "snake_case_영문_식별자",
  "name_ko": "한국어 이름 (통용명, 없으면 학명 음차 + 설명)",
  "name_en": "English common name",
  "sci": "학명 (종 단위가 어려우면 속/과, 그 경우 rank 표시)",
  "rank": "species | genus | family | order",
  "taxon_group": "fish | cephalopod | cnidarian | ctenophore | crustacean | echinoderm | mammal | reptile | annelid | tunicate | other",
  "zone": "epipelagic | mesopelagic | bathypelagic | abyssopelagic | hadal",
  "depth_m": { "min": 0, "max": 0, "typical": 0 },
  "length_m": { "avg": 0.0, "max": 0.0 },
  "size_label_ko": "사이트 라벨용, 예: 몸길이 약 30cm",
  "size_label_en": "e.g. Body length about 30 cm",
  "silhouette": {
    "body_plan": "몸 형태 한 줄 요약 (예: 길고 납작한 리본형)",
    "proportions": "옆모습 기준 길이:높이:폭 대략 비율, 예: 10:1.5:0.8",
    "key_parts_ko": ["실루엣을 결정하는 부위들, 예: 머리 위로 길게 뻗은 붉은 지느러미 줄기"],
    "side_view_ko": "옆에서 본 모습을 그림 그리듯 3~4문장으로 묘사"
  },
  "color": {
    "base_rgb": [0, 0, 0],
    "accent_rgb": [0, 0, 0],
    "pattern_ko": "무늬·색 특징",
    "translucent": false
  },
  "bioluminescence": {
    "has": false,
    "parts_ko": ["발광 부위"],
    "color_rgb": [0, 0, 0],
    "pattern_ko": "깜빡임, 연속광, 분사 등",
    "purpose_ko": "유인, 위장(역조명), 경고 등"
  },
  "motion": {
    "style": "undulate | fin_scull | jet | pulse | drift | crawl | walk | glide | fluke",
    "speed": "still | slow | medium | fast",
    "schooling": false,
    "group_size": "1 | 수십 | 수백 이상",
    "vertical_migration": false,
    "description_ko": "실제로 어떻게 움직이는지 2~3문장 (애니메이션 구현 참고용)"
  },
  "behavior": {
    "light_response_ko": "빛에 대한 반응 (모르면 null)",
    "threat_response_ko": "위협받을 때 반응 (먹물, 발광 분사, 웅크림 등)",
    "feeding_ko": "먹이·사냥 방식"
  },
  "facts": [
    { "ko": "사이트 라벨용 흥미로운 사실 한 문장 (60자 이내)", "en": "Same fact in English (under 120 chars)", "source": "URL" }
  ],
  "reference_images": [
    { "url": "옆모습이 잘 보이는 사진/도판 페이지 URL", "view": "side | top | front | other", "license": "가능하면 표기", "note": "" }
  ],
  "ascii_suitability": { "score": 1, "reason_ko": "아스키로 그렸을 때 알아보기 쉬운 정도 1~5와 이유" },
  "fame": 1,
  "confidence": "high | medium | low",
  "sources": ["정보 출처 URL들"]
}
```
- `facts`는 생물마다 1~2개.
- `fame`은 일반인 인지도 1(거의 모름)~5(누구나 앎).
- `reference_images`는 1~3개, **Wikimedia Commons, NOAA, MBARI, Schmidt Ocean 등 실제 존재하는 페이지만.** 이미지 URL을 지어내지 마.

## 4. 생물 외에 함께 조사할 것

### 4-1. 이벤트 구간 후보 3~5개
고래 낙하처럼 "한 장면"이 되는 생태 현상. 고래 낙하는 제외.
```json
{
  "id": "", "name_ko": "", "name_en": "",
  "depth_m": { "min": 0, "max": 0 },
  "description_ko": "어떤 장면인지 3~4문장",
  "visual_ko": "화면에 무엇이 보이는지 (구성 요소, 규모, 움직임)",
  "creatures_involved": ["관련 생물 id 또는 이름"],
  "facts": [{ "ko": "", "en": "", "source": "" }],
  "reference_images": [{ "url": "", "note": "" }],
  "sources": [""]
}
```

### 4-2. 수심별 환경 수치
다음 수심마다: 0, 50, 100, 200, 500, 1000, 2000, 3000, 4000, 6000, 8000, 10935m
```json
{ "depth_m": 0, "pressure_atm": 0, "temp_c": 0, "light_percent": 0, "note_ko": "이 수심에서 특징적인 점 한 줄", "sources": [""] }
```
- `light_percent`는 수면 대비 남은 햇빛 비율. 맑은 외양 기준, 아주 작은 값은 지수표기(예: 1e-9) 가능.
- `temp_c`는 전 세계 외양 평균 기준 대략값.

## 5. 출력 형식 (중요)
- **유효한 JSON 하나만** 출력. 설명 문장, 마크다운, 주석(`//`) 금지.
- 최상위 구조:
```json
{
  "version": "1.0",
  "excluded_existing": ["Sardinops melanostictus", "..."],
  "creatures": [ ... ],
  "events": [ ... ],
  "environment": [ ... ]
}
```
- `creatures`는 수심 `typical` 오름차순 정렬.
- 모르는 값은 추측하지 말고 `null`로 두고 `confidence`를 낮춰.
- 수치(수심, 크기)는 신뢰할 만한 출처 기준, 출처 간 차이가 크면 보수적인 값.
- 응답 길이 제한으로 한 번에 다 못 쓰면, **수심대 하나씩 나눠서** 출력하고 마지막에 "이어서" 라고 하면 계속하는 방식으로 해. 이 경우 각 응답도 위 최상위 구조를 지키되 해당 부분만 채워.
