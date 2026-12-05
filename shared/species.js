// ASCII Deep Sea — 2D 페이지와 1인칭 페이지가 함께 쓰는 생물 정의
//
//   ASCII.SPECIES.<id>   이름·학명·크기·설명·수심·색 (두 페이지의 라벨이 같은 출처를 씀)
//   ASCII.SHAPES.<id>    모델 좌표계(단위 길이 ≈ 몸통 크기)에서 E에 기하를 쏟아내는 함수.
//                        E.pose(...)로 자세·크기를 잡는 것(배치)은 호출하는 페이지 몫이다.
//
// 배치(경로·크기·조명 반응)는 페이지마다 다르다:
//   2D 페이지 — px 단위, 커서 반응, 화면 고정 위치
//   1인칭 페이지 — m 단위 월드 좌표
// 두 페이지 사이에 달라지는 모양(예: 2D는 촉수를 줄여서 그림)은 SHAPES의 opt로 받는다.
(function (g) {
  const A = g.ASCII;
  const { smooth, gauss } = A;

  A.SPECIES = {
    sardine: {
      name: '정어리 떼', sci: 'Sardinops melanostictus', size: '몸길이 약 20cm', depth: 140,
      col: [215, 235, 248], glowCol: [0, 0, 0],
      fact: '수천 마리가 한 몸처럼 방향을 틀어 포식자의 눈을 헷갈리게 해요.'
    },
    squid: {
      name: '대왕오징어', sci: 'Architeuthis dux', size: '촉수까지 최대 약 12m', depth: 720,
      col: [215, 98, 88], glowCol: [0, 0, 0],
      fact: '지름 25cm가 넘는 눈을 가졌어요. 동물 중 가장 큰 눈에 속해요.'
    },
    whale: {
      name: '향유고래', sci: 'Physeter macrocephalus', size: '수컷 몸길이 약 16m', depth: 980,
      col: [160, 166, 178], glowCol: [0, 0, 0],
      fact: '대왕오징어를 사냥하러 1,000m 넘게 잠수해요. 한 번에 한 시간 넘게 숨을 참기도 해요.'
    },
    jelly: {
      name: '심해 해파리', sci: 'Scyphozoa', size: '갓 지름 약 15~20cm', depth: 1250,
      col: [0, 0, 0], glowCol: [130, 210, 255],
      fact: '심해 해파리 대부분은 위협을 받으면 몸 전체로 빛을 내요. 빛으로 더 큰 포식자를 불러 공격자를 쫓는다는 가설도 있어요.'
    },
    // ---- 2단계 추가 (deep_sea_creatures_38.json에서 수심대별로 고름). 수심은 서식 범위 안에서 장면 배치에 맞게 정함 ----
    sunfish: {
      id: 'mola_mola_sunfish', name: '개복치', sci: 'Mola mola', size: '몸길이 약 1.8m', depth: 95,
      col: [135, 145, 155], glowCol: [0, 0, 0], altCol: [210, 215, 220],
      fact: '꼬리지느러미 대신 뒤쪽이 뭉툭하게 잘린 독특한 몸을 가졌어요. 한 번에 알을 수억 개나 낳는다고 알려져 있어요.'
    },
    sailfish: {
      id: 'istiophorus_platypterus_sailfish', name: '돛새치', sci: 'Istiophorus platypterus', size: '몸길이 약 2.2m', depth: 330,
      col: [70, 135, 210], glowCol: [0, 0, 0], altCol: [225, 235, 245],
      fact: '몸길이만큼 큰 돛 모양 등지느러미를 가졌어요. 길고 뾰족한 주둥이와 날렵한 몸 덕분에 아주 빠르게 헤엄쳐요.'
    },
    whaleShark: {
      id: 'rhincodon_typus_whale_shark', name: '고래상어', sci: 'Rhincodon typus', size: '몸길이 약 12m (최대 18m 이상)', depth: 480,
      col: [82, 108, 135], glowCol: [0, 0, 0], altCol: [222, 228, 232],
      fact: '세상에서 가장 큰 물고기예요. 이름과 달리 상어이고, 이빨로 사냥하지 않고 입을 크게 벌려 플랑크톤과 작은 물고기를 걸러 먹어요. 등의 흰 점 무늬는 사람 지문처럼 개체마다 달라요.'
    },
    pyrosome: {
      id: 'pyrosoma_pyrosome', name: '파이로솜', sci: 'Pyrosomatidae', size: '군체 길이 약 8m (최대 20m 이상)', depth: 460,
      col: [228, 190, 205], glowCol: [105, 235, 215], altCol: [255, 225, 235],
      fact: '수많은 작은 개체가 모여 속이 빈 긴 통 모양을 이룬 군체예요. 건드리거나 빛이 닿으면 푸른 빛이 몸을 따라 물결처럼 번져요.'
    },
    lanternShark: {
      id: 'etmopterus_lanternshark', name: '랜턴상어', sci: 'Etmopterus', size: '몸길이 약 45cm', depth: 1430,
      col: [58, 64, 74], glowCol: [80, 235, 190], altCol: [100, 108, 118],
      fact: '배와 옆구리에 빛을 내는 기관이 있어서, 아래에서 올려다보는 포식자에게 몸의 윤곽이 보이지 않게 해요. 가장 작은 상어 무리 중 하나예요.'
    },
    jewelSquid: {
      id: 'histioteuthis_jewel_squid', name: '보석오징어', sci: 'Histioteuthis', size: '외투 길이 약 20~30cm', depth: 1570,
      col: [172, 70, 60], glowCol: [110, 200, 255], altCol: [225, 145, 125],
      fact: '몸 곳곳에 보석처럼 박힌 발광기가 반짝여요. 두 눈의 크기가 달라서, 큰 눈은 위에서 내려오는 희미한 빛을, 작은 눈은 아래의 발광을 본다고 알려져 있어요.'
    },
    oarfish: {
      id: 'regalecus_glesne_oarfish', name: '산갈치', sci: 'Regalecus glesne', size: '최대 약 11m', depth: 610,
      col: [210, 215, 225], glowCol: [0, 0, 0], altCol: [220, 55, 65],
      fact: '가장 긴 경골어류 중 하나예요. 머리 위의 붉은 지느러미 볏이 은빛 리본 같은 몸과 선명하게 대비돼요.'
    },
    vampireSquid: {
      id: 'vampyroteuthis_infernalis', name: '흡혈오징어', sci: 'Vampyroteuthis infernalis', size: '몸길이 약 15–30cm', depth: 1700,
      col: [115, 30, 45], glowCol: [75, 205, 255], altCol: [75, 20, 32],
      fact: '오징어도 문어도 아닌 독립된 무리예요. 방해받으면 팔 사이의 막을 뒤집어 망토처럼 몸을 감싸요.'
    },
    gulper: {
      id: 'eurypharynx_pelecanoides_gulper_eel', name: '펠리컨장어', sci: 'Eurypharynx pelecanoides', size: '몸길이 약 75cm', depth: 2050,
      col: [135, 140, 170], glowCol: [255, 115, 145], altCol: [200, 150, 165],
      fact: '턱뼈가 길게 발달해 입을 크게 벌릴 수 있어요. 채찍처럼 가는 꼬리 끝에는 붉은빛을 내는 기관이 있어요.'
    },
    krill: {
      id: 'euphausia_superba_krill', name: '남극크릴 군집', sci: 'Euphausia superba', size: '개체 약 5cm (군집)', depth: 55,
      col: [235, 120, 105], glowCol: [90, 210, 255], altCol: [200, 225, 240],
      fact: '수백에서 수만 마리가 한 무리로 뭉쳐 방향을 일제히 바꿔요. 수염고래·펭귄·물범의 핵심 먹이가 되는 생태계의 바탕이에요.'
    },
    eagleRay: {
      id: 'aetobatus_narinari_eagle_ray', name: '얼룩매가오리', sci: 'Aetobatus narinari', size: '날개폭 약 1.5m', depth: 145,
      col: [88, 116, 168], glowCol: [0, 0, 0], altCol: [245, 245, 240],
      fact: '짙은 바탕에 흰 점무늬와 긴 꼬리가 특징이에요. 날개 같은 가슴지느러미를 위아래로 저으며 하늘을 날듯 헤엄쳐요.'
    },
    loggerhead: {
      id: 'caretta_caretta_loggerhead', name: '붉은바다거북', sci: 'Caretta caretta', size: '등갑 길이 약 90cm', depth: 200,
      col: [195, 112, 68], glowCol: [0, 0, 0], altCol: [238, 220, 175],
      fact: '큰 머리와 강한 턱으로 단단한 껍데기를 가진 먹이도 깨뜨려요. 수천 킬로미터를 이동하다 태어난 해변 근처로 돌아와요.'
    },
    yellowfin: {
      id: 'thunnus_albacares_yellowfin', name: '황다랑어', sci: 'Thunnus albacares', size: '몸길이 약 1.5m', depth: 245,
      col: [48, 102, 160], glowCol: [250, 210, 55], altCol: [228, 232, 238],
      fact: '다 자라면 제2등지느러미와 뒷지느러미가 길게 자라 노란 낫 모양이 돼요. 거의 쉬지 않고 꼬리를 빠르게 저으며 먼 거리를 헤엄쳐요.'
    },
    hatchetfish: {
      id: 'argyropelecus_hatchetfish', name: '은도끼고기', sci: 'Argyropelecus', size: '몸길이 약 8cm', depth: 300,
      col: [170, 182, 205], glowCol: [95, 205, 255], altCol: [215, 224, 238],
      fact: '배의 발광기가 위에서 내려오는 빛의 밝기에 맞춰 빛을 내서 몸의 그림자를 지워요. 도끼날처럼 깊고 납작한 몸이 이름의 유래예요.'
    },
    ctenophore: {
      id: 'bolinopsis_infundibulum_ctenophore', name: '투구빗해파리', sci: 'Bolinopsis infundibulum', size: '몸길이 약 12cm', depth: 282,
      col: [205, 225, 240], glowCol: [110, 210, 255], altCol: [150, 255, 235],
      fact: '독침 대신 섬모 빗줄과 끈끈한 점액으로 먹이를 잡는 빗해파리예요. 자극을 받으면 빗줄을 따라 푸른빛이 흘러요.'
    },
    seaAngel: {
      id: 'clione_limacina_sea_angel', name: '바다천사', sci: 'Clione limacina', size: '몸길이 약 3cm', depth: 25,
      col: [205, 228, 242], glowCol: [0, 0, 0], altCol: [238, 108, 72],
      fact: '날개처럼 생긴 발을 팔랑이며 하늘을 날듯 헤엄치는 투명한 바다 달팽이예요. 몸속의 주황빛 장기가 비쳐 보여요.'
    },
    nautilus: {
      id: 'nautilus_pompilius', name: '앵무조개', sci: 'Nautilus pompilius', size: '껍데기 지름 약 20cm', depth: 400,
      col: [236, 218, 188], glowCol: [0, 0, 0], altCol: [190, 100, 58],
      fact: '소용돌이 껍데기의 여러 방에 가스를 채우고 빼서 떠오르고 가라앉아요. 수억 년 전부터 모습이 크게 변하지 않아 살아있는 화석이라고 불려요.'
    },
    fireflySquid: {
      id: 'watasenia_scintillans_firefly_squid', name: '반딧불오징어', sci: 'Watasenia scintillans', size: '외투장 약 6cm', depth: 770,
      col: [160, 70, 58], glowCol: [70, 195, 255], altCol: [215, 120, 100],
      fact: '팔 끝과 몸 곳곳의 발광 기관으로 푸른빛을 내요. 밤이 되면 표층 가까이 올라오는 일주 수직 이동을 해요.'
    },
    atolla: {
      id: 'atolla_wyvillei_alarm_jelly', name: '아톨라해파리', sci: 'Atolla wyvillei', size: '갓 지름 약 10~15cm', depth: 1110,
      col: [150, 28, 42], glowCol: [120, 205, 255], altCol: [200, 60, 70],
      fact: '공격을 받으면 갓 둘레의 발광 고리를 빙글빙글 돌리며 번쩍여요. 경보처럼 더 큰 포식자를 불러들인다고 해요.'
    },
    seaSpider: {
      id: 'colossendeis_giant_sea_spider', name: '심해바다거미', sci: 'Colossendeis', size: '몸길이 약 30~50cm', depth: 4300,
      col: [185, 108, 58], glowCol: [0, 0, 0], altCol: [230, 170, 110],
      fact: '몸통은 아주 작고 가는 다리가 대부분을 차지해요. 다리로 해저를 성큼성큼 걸어 다녀요.'
    },
    seahorse: {
      id: 'hippocampus_seahorse', name: '해마', sci: 'Hippocampus', size: '몸길이 약 10cm', depth: 33,
      col: [230, 172, 66], glowCol: [0, 0, 0], altCol: [250, 228, 162],
      fact: '몸을 곧게 세우고 꼬리로 해초를 감은 채 쉬어요. 등지느러미를 눈에 안 보일 만큼 빠르게 떨어 천천히 나아가요. 새끼는 수컷이 배 주머니에서 낳아요.'
    },
    moonJelly: {
      id: 'aurelia_aurita_moon_jelly', name: '보름달물해파리', sci: 'Aurelia aurita', size: '갓 지름 약 15~25cm', depth: 40,
      col: [200, 218, 236], glowCol: [0, 0, 0], altCol: [222, 128, 196],
      fact: '갓 위로 비치는 말발굽 모양 네 고리는 생식 기관이에요. 독이 약한 짧은 촉수로 점액에 걸린 플랑크톤을 먹어요.'
    },
    pufferfish: {
      id: 'tetraodontidae_pufferfish', name: '복어', sci: 'Tetraodontidae', size: '몸길이 약 20~30cm', depth: 122,
      col: [208, 175, 112], glowCol: [0, 0, 0], altCol: [246, 238, 214],
      fact: '위협을 느끼면 물을 가득 들이마셔 몸을 크게 부풀려요. 이때 몸 표면의 가시가 곤두서요. 종에 따라 강한 독을 가진 것도 있어요.'
    },
    cuttlefish: {
      id: 'sepia_esculenta_cuttlefish', name: '갑오징어', sci: 'Sepia esculenta', size: '외투 길이 약 20cm', depth: 78,
      col: [188, 150, 100], glowCol: [0, 0, 0], altCol: [238, 218, 174],
      fact: '몸 색과 무늬를 순식간에 바꿔 주변에 숨거나 상대를 놀라게 해요. 몸 둘레의 긴 지느러미를 물결치듯 움직여 천천히 나아가요.'
    },
    lionfish: {
      id: 'pterois_volitans_lionfish', name: '쏠배감펭', sci: 'Pterois volitans', size: '몸길이 약 30cm', depth: 66,
      col: [174, 72, 54], glowCol: [0, 0, 0], altCol: [246, 232, 214],
      fact: '부채처럼 펼친 가슴지느러미와 등의 긴 가시로 유명해요. 가시에는 독이 있어서 천천히 헤엄쳐도 포식자가 잘 건드리지 않아요.'
    },
    orca: {
      id: 'orcinus_orca', name: '범고래', sci: 'Orcinus orca', size: '몸길이 약 6m', depth: 75,
      col: [88, 102, 128], glowCol: [0, 0, 0], altCol: [250, 250, 252],
      fact: '수컷의 등지느러미는 높이가 1.8m까지 자라요. 무리마다 고유한 소리 방언과 사냥법을 가지고 있어요.'
    },
    viperfish: {
      id: 'chauliodus_sloani_viperfish', name: '독사고기', sci: 'Chauliodus sloani', size: '몸길이 약 25cm', depth: 840,
      col: [95, 112, 148], glowCol: [85, 215, 255], altCol: [225, 235, 245],
      fact: '입 밖으로 삐져나온 긴 이빨과 등에서 길게 뻗은 지느러미 가시가 특징이에요. 몸 옆을 따라 늘어선 발광기가 어둠 속에서 점선처럼 보여요.'
    },
    greenlandShark: {
      id: 'somniosus_microcephalus_greenland_shark', name: '그린란드상어', sci: 'Somniosus microcephalus', size: '최대 약 6.4m', depth: 2650,
      col: [165, 148, 136], glowCol: [0, 0, 0], altCol: [205, 192, 182],
      fact: '성장과 대사가 극도로 느리고 수명이 아주 긴 척추동물로 알려져 있어요. 꼬리를 아주 느리게 흔들며 차가운 바다를 천천히 순항해요.'
    },
    fanfinAngler: {
      id: 'caulophryne_fanfin_anglerfish', name: '부채지느러미아귀', sci: 'Caulophryne', size: '몸길이 약 12–20cm', depth: 5520,
      col: [120, 126, 156], glowCol: [120, 215, 255], altCol: [195, 205, 228],
      fact: '부채살처럼 길게 뻗은 등지느러미와 뒷지느러미 줄기가 특징이에요. 그 줄기들이 물결의 진동을 느끼는 감각 역할을 해요.'
    },
    goblinShark: {
      id: 'mitsukurina_owstoni_goblin_shark', name: '고블린샤크', sci: 'Mitsukurina owstoni', size: '몸길이 약 3m', depth: 3450,
      col: [238, 150, 165], glowCol: [0, 0, 0], altCol: [250, 225, 228],
      fact: '납작하게 길어진 주둥이에 전기를 감지하는 기관이 있어 먹이를 찾아요. 먹이가 다가오면 턱을 앞으로 쭉 뻗어 낚아채요.'
    },
    tripodFish: {
      id: 'bathypterois_grallator_tripod_fish', name: '세발치고기', sci: 'Bathypterois grallator', size: '몸길이 약 25–35cm', depth: 3750,
      col: [120, 114, 130], glowCol: [0, 0, 0], altCol: [185, 185, 195],
      fact: '길게 뻗은 지느러미 가시로 바닥에 삼발이처럼 서 있어요. 눈이 작아서 시각보다 흐름과 촉각에 의존해요.'
    },
    isopod: {
      id: 'bathynomus_giganteus_giant_isopod', name: '거대심해등각류', sci: 'Bathynomus giganteus', size: '몸길이 약 30–50cm', depth: 3950,
      col: [155, 145, 165], glowCol: [0, 0, 0], altCol: [200, 190, 210],
      fact: '등각류 중에서도 손꼽히게 큰 종이에요. 먹이가 드문 심해에서 오랫동안 굶어도 버텨요.'
    },
    seaCucumber: {
      id: 'psychropotes_longicauda_sea_pig_rel', name: '심해해삼', sci: 'Psychropotes longicauda', size: '몸길이 약 20–35cm', depth: 4650,
      col: [140, 62, 100], glowCol: [0, 0, 0], altCol: [195, 120, 155],
      fact: '심해 바닥의 유기물을 먹으며 퇴적물을 순환시켜요. 뒤쪽으로 길게 뻗은 꼬리 돌기가 독특한 옆모습을 만들어요.'
    },
    grenadier: {
      id: 'coryphaenoides_armatus_abyssal_grenadier', name: '심해민태', sci: 'Coryphaenoides armatus', size: '몸길이 약 50–90cm', depth: 5250,
      col: [170, 150, 128], glowCol: [0, 0, 0], altCol: [215, 200, 180],
      fact: '심해저에서 흔히 볼 수 있는 대표적인 물고기예요. 꼬리 끝이 채찍처럼 길고 가늘게 뻗어요.'
    },
    hadalAmphipod: {
      id: 'hirondellea_gigas_hadal_amphipod', name: '초심해옆새우', sci: 'Hirondellea gigas', size: '몸길이 약 3~5cm', depth: 6700,
      col: [225, 220, 210], glowCol: [0, 0, 0], altCol: [250, 245, 235],
      fact: '아주 깊은 해구 바닥에서 떼 지어 사는 작은 갑각류예요. 가라앉은 식물 조각과 동물 사체를 먹어 치우는 청소부예요.'
    },
    swimCucumber: {
      id: 'benthodytes_hadal_sea_cucumber', name: '초심해부유해삼', sci: 'Benthodytes', size: '몸길이 약 15~30cm', depth: 7500,
      col: [150, 62, 108], glowCol: [0, 0, 0], altCol: [222, 140, 178],
      fact: '바닥을 기는 보통 해삼과 달리 몸 앞쪽의 넓은 막을 펄럭이며 물속을 떠다니는 해삼이에요.'
    },
    amphipod: {
      id: 'alicella_gigantea_supergiant_amphipod', name: '초심해단각류', sci: 'Alicella gigantea', size: '몸길이 약 20–34cm', depth: 8600,
      col: [235, 225, 205], glowCol: [0, 0, 0], altCol: [250, 245, 235],
      fact: '단각류 중에서도 손꼽히는 초대형 종이에요. 최대 30cm가 넘는 개체도 기록됐어요.'
    }
  };

  const SH = A.SHAPES = {};

  // ---------- 정어리 한 마리 ----------
  // wig: 꼬리 흔들림(0 근처), alb(u): 몸통 길이 방향 밝기
  SH.sardine = function (E, wig, alb) {
    E.tube(12, 8, u => [0.5 - u, 0, wig * u * u], u => { const r = 0.14 * Math.pow(Math.sin(Math.PI * Math.min(0.98, u * 1.1 + 0.02)), 0.7) + 0.01; return [r, r * 0.55]; }, 0, { alb });
    E.surf(3, 4, (u, v) => [-0.52 - 0.2 * u, (v - 0.5) * 0.36 * (0.3 + u), wig], 0, { two: true });
  };

  // ---------- 대왕오징어 ----------
  // jet: 0~1 몸통 수축(수축할 때 앞으로 튀어나감)
  // opt.mode  'compact' 2D용(긴 촉수를 짧게 줄여 화면에 맞춤) | 'real' 1인칭용(실제 비율의 긴 촉수)
  // opt.eyeMat, opt.eyeAlb  눈 재질/밝기 (2D는 보조색 재질, 1인칭은 밝기를 올림)
  SH.squid = function (E, t, jet, opt = {}) {
    const real = opt.mode === 'real';
    E.tube(26, 14, u => [u * 2.3, 0.03 * Math.sin(u * 3), 0], u => { const r = 0.3 * (1 - Math.pow(u, 1.7)) * (0.92 + 0.12 * jet) + 0.02; return [r, r]; }, 0,
      { alb: u => 0.75 + 0.25 * Math.sin(u * 40) });
    E.surf(6, 8, (u, v) => { const w = 0.5 * (1 - Math.abs(2 * u - 1)); return [1.75 + 0.6 * u, 0, (v - 0.5) * 2 * w]; }, 0, { two: true });
    E.ellip(-0.18, 0, 0, 0.26, 0.24, 0.24, 18, 0);
    for (const sz of [-1, 1]) E.ellip(-0.18, 0.04, sz * 0.21, 0.1, 0.1, 0.05, 10, opt.eyeMat || 0, opt.eyeAlb ? { alb: opt.eyeAlb } : {});
    for (let k = 0; k < 8; k++) {
      const th = k / 8 * Math.PI * 2;
      E.tube(18, 5, u => [-0.4 - u * 1.4, (0.12 + u * 0.45) * Math.cos(th) + 0.18 * u * Math.sin(t * 1.5 + u * 4 + k), (0.12 + u * 0.45) * Math.sin(th) + 0.18 * u * Math.cos(t * 1.3 + u * 4 + k)],
        u => { const r = 0.06 * (1 - u) + 0.012; return [r, r]; }, 0);
    }
    for (const sg of [-1, 1]) {
      if (real) {
        const tc = u => [-0.4 - u * 10.5, sg * (0.1 + u * 0.5) + 0.6 * u * Math.sin(t * 0.9 + u * 3 + sg), 0.7 * u * Math.cos(t * 0.7 + u * 2.5)];
        E.tube(60, 4, tc, () => [0.03, 0.03], 0);
        const e = tc(1); E.ellip(e[0] + 0.25, e[1], e[2], 0.35, 0.07, 0.07, 10, 0);
      } else {
        const tc = u => [-0.4 - u * 4.2, sg * (0.1 + u * 0.35) + 0.25 * u * Math.sin(t * 0.9 + u * 3 + sg), 0.3 * u * Math.cos(t * 0.7 + u * 2.5)];
        E.line(70, tc, 0);
        const e = tc(1); E.ellip(e[0] + 0.12, e[1], e[2], 0.18, 0.05, 0.05, 8, 0);
      }
    }
  };

  // ---------- 향유고래 ----------
  // 절차적(튜브) 모델. Blender 메시가 준비되면 1인칭에서는 그쪽을 쓰고 이건 대체용.
  // opt.eyes: 눈 그리기
  SH.whale = function (E, t, opt = {}) {
    const und = u => 0.45 * Math.sin(t * 1.1 - u * 3) * u * u;
    E.tube(44, 20, u => [6 - 12 * u, und(u), 0], u => {
      let r = u < 0.36 ? 1.25 : 1.25 * (1 - Math.pow((u - 0.36) / 0.64, 1.25)) + 0.14;
      if (u < 0.05) r *= Math.sqrt(u / 0.05) * 0.6 + 0.4;
      return [r, r * 0.85];
    }, 0, { sq: 0.75, alb: u => 0.78 + 0.22 * Math.sin(u * 90) * (u > 0.3 ? 1 : 0.3) });
    E.tube(16, 6, u => [5.1 - 3.4 * u, -1.05, 0], () => [0.16, 0.2], 0);
    for (const sz of [-1, 1]) E.surf(5, 4, (u, v) => [3.4 - 0.6 * v, -0.6 - 0.5 * u, sz * (0.9 + 0.9 * u)], 0, { two: true });
    E.surf(8, 8, (u, v) => { const w = 1.8 * (1 - Math.pow(Math.abs(2 * v - 1), 1.5)); return [-6 - u, und(1) + 0.1 * Math.sin(t * 1.1), (v - 0.5) * 2 * (0.3 + w * u)]; }, 0, { two: true });
    if (opt.eyes) for (const sz of [-1, 1]) E.surf(6, 6, (u, v) => [4.3 + 0.12 * Math.cos(u * 6.28), 0.15 + 0.12 * Math.sin(u * 6.28) * v, sz * 1.02], 0, { two: true, alb: () => 0.15 });
  };
  // Blender 메시용 척추 12본 (머리 → 꼬리 x좌표)과 굽힘각
  A.WHALE_BONE_X = [8.1, 5.5, 3.6, 2.0, 0.6, -0.8, -2.2, -3.5, -4.7, -5.8, -6.8, -7.6];
  SH.whaleBend = function (t) {
    const nb = A.WHALE_BONE_X.length, a = [];
    for (let k = 0; k < nb; k++) { const kk = k / (nb - 1); a.push(0.16 * Math.sin(t * 1.1 - k * 0.55) * kk * kk); }
    return a;
  };

  // ---------- 심해 해파리 ----------
  // 박동 위상 c(0~1). 박동 때 갓이 좁아지고 위로 밀림
  SH.jellyPulse = function (t) { const p = (t / 2.6) % 1; return p < 0.22 ? smooth(0, 0.22, p) : 1 - smooth(0.22, 1, p); };
  // fl: 발광 세기 배율, opt.flip: 갓 표면 법선 뒤집기(2D 페이지)
  SH.jelly = function (E, t, fl, opt = {}) {
    const c = SH.jellyPulse(t);
    const prof = ph => [Math.sin(ph) * (1 - 0.2 * c), Math.cos(ph) * 0.62 * (1 + 0.16 * c)];
    E.surf(48, 22, (u, v) => { const th = u * Math.PI * 2, ph = v * 1.78, [r, y] = prof(ph); return [r * Math.cos(th), y, r * Math.sin(th)]; }, 1, {
      flip: !!opt.flip,
      em: (u, v) => (0.28 + 0.5 * Math.pow(Math.abs(Math.cos(u * Math.PI * 8)), 18) + 0.9 * gauss(v - 1, 0.08) * (1 + 0.6 * c)
        + (v < 0.55 ? 0.7 * gauss(v - 0.35, 0.1) * Math.pow(0.5 + 0.5 * Math.cos(u * Math.PI * 8), 2) : 0)) * fl
    });
    const [rr, ry] = prof(1.78);
    for (let k = 0; k < 4; k++) {
      const th0 = k / 4 * Math.PI * 2;
      E.surf(30, 4, (u, v) => {
        const th = th0 + u * 2.2 + t * 0.3, rad = 0.08 + 0.15 * u + 0.06 * Math.sin(u * 25 + t * 3) * (v - 0.5), w = (v - 0.5) * 0.36 * (1 - 0.5 * u);
        return [rad * Math.cos(th) - w * Math.sin(th), 0.1 - u * 1.7, rad * Math.sin(th) + w * Math.cos(th)];
      }, 1, { two: true, em: u => 0.75 * (1 - u) * fl });
    }
    for (let k = 0; k < 16; k++) {
      const th = k / 16 * Math.PI * 2, bx = rr * Math.cos(th) * 0.95, bz = rr * Math.sin(th) * 0.95;
      E.line(60, u => [bx * (1 - 0.3 * u * c) + 0.3 * u * Math.sin(t * 1.1 - u * 5 + k), ry - u * 2.7, bz * (1 - 0.3 * u * c) + 0.3 * u * Math.cos(t * 0.9 - u * 4 + k)], 1,
        u => (0.38 * Math.pow(1 - u, 1.3) + gauss(u - ((t * 0.32 + k * 0.13) % 1.3), 0.05) * (1 - u)) * fl);
    }
  };

  // =====================================================================
  // 2단계 추가 생물. 모두 모델 좌표계: +x 앞, +y 위, z 좌우. wave 계열은 몸이 헤엄치며 휘는 z 변위.
  // =====================================================================
  const { vnoise } = A;
  const PI = Math.PI, TAU = Math.PI * 2;
  // 몸통 곡면 헬퍼: 중심선 X(u), 단면 반지름 R(u), 위쪽/아래쪽 납작함, 몸통 휨 wave(u)
  const bodySurf = (X, R, wave, up, dn, wz) => (u, v) => {
    const th = v * TAU, r = R(u), c = Math.cos(th);
    return [X(u), r * c * (c > 0 ? up : dn), r * wz * Math.sin(th) + wave(u)];
  };

  // ---------- 개복치 ----------
  // 원반 모양 몸통(주름진 얼룩 피부), 뒤가 잘린 물결 모양 키 판, 위아래로 솟은 큰 지느러미를 노 젓듯 흔듦. 작은 부리 입과 둥근 눈.
  SH.sunfish = function (E, t) {
    const sc = Math.sin(t * 1.3), a = 0.6, b = 0.44, c = 0.17;
    // 피부: 은회색 바탕에 얼룩 + 몸을 감싸는 주름 + 군데군데 기생충 점
    const skin = (u, v) => 1.0 + 0.3 * vnoise(u * 24, v * 16) - 0.18 * Math.pow(Math.abs(Math.sin(v * 60 + 4 * vnoise(u * 5, v * 5))), 4) - (vnoise(u * 60 + 7, v * 40) > 0.82 ? 0.35 : 0);
    E.surf(48, 28, (u, v) => {
      const th = u * TAU, ph = v * PI, cx = Math.cos(th);
      const hump = 1 + 0.08 * Math.exp(-Math.pow((cx - 0.8) * 2.2, 2) * (Math.cos(ph) > 0.3 ? 1 : 3));   // 이마가 살짝 솟음
      return [a * cx * Math.sin(ph) * (cx < 0 ? 0.88 : 1), b * Math.cos(ph) * hump, c * Math.sin(th) * Math.sin(ph)];
    }, 0, {
      mat: (u, v, p) => p[1] < -0.2 ? 2 : 0,
      alb: skin
    });
    // 키 판: 뒤쪽 가장자리를 따라 주름진 띠 (가닥 느낌으로 얇은 줄무늬)
    E.surf(26, 8, (u, v) => {
      const y = (u - 0.5) * 0.92, x = -0.52 * (1 - 0.6 * y * y) - 0.05 * v - 0.025 * Math.sin(u * 46) * v;
      return [x, y, 0.014 * Math.sin(u * 22 + t * 1.5) * (0.3 + v)];
    }, 0, { two: true, alb: (u, v) => 0.55 + 0.4 * Math.pow(Math.abs(Math.sin(u * 70)), 3) });
    E.tube(22, 5, u => { const y = (u - 0.5) * 0.9; return [-0.52 * (1 - 0.6 * y * y) - 0.04 * Math.sin(u * 40), y, 0.012 * Math.sin(u * 20 + t)]; },
      u => [0.04, 0.085 * (1 - 0.5 * Math.abs(2 * u - 1))], 0, { alb: u => 0.5 + 0.4 * Math.abs(Math.sin(u * 60)) });
    for (const sy of [1, -1]) {                                      // 등지느러미 / 뒷지느러미: 키 큰 낫 모양, 가닥(줄무늬) + 끝이 물결
      E.surf(16, 14, (u, v) => {
        const x = 0.1 - 0.62 * u, yb = b * Math.sqrt(Math.max(0, 1 - (x / a) * (x / a))) * 0.97;
        const top = yb + 1.0 * Math.pow(u, 0.9) * (1 - 0.3 * u) * (1 - 0.05 * Math.sin(u * 30 + t * 2) * v);
        return [x - 0.06 * v * u, sy * (yb + v * (top - yb)), sc * 0.15 * v * (0.4 + u) * sy];
      }, 0, { two: true, alb: (u, v) => 0.7 + 0.3 * Math.pow(Math.abs(Math.cos(u * 11)), 3) + 0.3 * Math.pow(Math.abs(Math.sin(u * 90 + v * 4)), 4) });
    }
    for (const sz of [-1, 1]) {                                      // 가슴지느러미: 작은 부채, 퍼덕임
      E.surf(8, 8, (u, v) => [0.26 - 0.2 * u, -0.12 - 0.14 * u * (0.4 + v) + 0.04 * sc, sz * (0.16 + 0.2 * u)], 0, { two: true, alb: (u, v) => 0.6 + 0.3 * Math.abs(Math.sin(v * 24)) });
      E.ellip(0.4, 0.1, sz * 0.15, 0.085, 0.085, 0.045, 10, 0, { alb: () => 1.3 });              // 눈 흰자
      E.ellip(0.41, 0.1, sz * 0.172, 0.05, 0.05, 0.03, 8, 0, { alb: () => 0.5 });                 // 홍채
      E.ellip(0.415, 0.1, sz * 0.185, 0.03, 0.03, 0.02, 6, 0, { alb: () => 0.03 });               // 동공
      E.tube(10, 3, u => [0.2 - 0.03 * u, 0.1 - 0.36 * u, sz * (0.17 - 0.01 * u)], () => [0.008, 0.008], 0, { alb: () => 0.5 });   // 아가미 틈
    }
    const gape = Math.pow(Math.max(0, Math.sin(t * 0.9)), 8);       // 가끔 뻐끔
    E.ellip(0.58, -0.05 - 0.01 * gape, 0, 0.07, 0.05 + 0.02 * gape, 0.08, 10, 0, { alb: () => 0.4 });   // 작은 입(부리)
    E.ellip(0.62, -0.03, 0, 0.025, 0.03, 0.05, 6, 0, { alb: () => 1.2 });                              // 합쳐진 이빨판
  };

  // ---------- 돛새치 ----------
  // 푸른 등 + 은빛 배, 흥분하면 몸의 세로 줄무늬가 번쩍이고, 점박이 돛을 폈다 접으며 힘차게 꼬리를 침. 긴 창 주둥이, 가는 배지느러미, 꼬리자루 잔지느러미
  // opts.bigSail: 실제 돛새치처럼 머리 바로 뒤부터 몸길이 대부분을 덮는 높은 돛 (메인 사이트용. 기본값은 기존 모양)
  SH.sailfish = function (E, t, opts) {
    const sm = A.smooth, beat = t * 2.6, big = !!(opts && opts.bigSail);
    const wave = u => 0.15 * Math.sin(beat - u * 6.2) * Math.pow(u, 1.5) + 0.025 * Math.sin(t * 1.3 - u * 3);        // 꼬리 쪽으로 커지는 몸의 S자 물결
    const X = u => 0.75 - 1.85 * u;
    const R = u => 0.24 * Math.sqrt(Math.sin(PI * (0.04 + 0.96 * Math.min(u * 2.0, 0.5)))) * Math.pow(1 - u, 0.9) + 0.014;
    const flash = 0.25 + 0.75 * sm(0.2, 0.9, 0.5 + 0.5 * Math.sin(t * 0.55));                                         // 줄무늬 번쩍임 세기
    const sailUp = (big ? 0.93 : 0.55) + (big ? 0.07 : 0.45) * sm(-0.6, 0.6, Math.sin(t * 0.45 + 1));                  // 돛을 접었다 폄 (bigSail은 거의 항상 펴 둠)
    E.surf(52, 22, bodySurf(X, R, wave, 1, 0.9, 0.62), 0, {
      mat: (u, v) => Math.cos(v * TAU) < -0.12 ? 2 : 0,                                                               // 은빛 배
      alb: (u, v) => {
        const back = Math.cos(v * TAU) > -0.12, bars = Math.pow(Math.abs(Math.sin(u * 58 + 0.5)), 7) * flash;
        return back ? 0.85 + 0.2 * A.vnoise(u * 30, v * 10) + 1.0 * bars : 0.9 + 0.2 * A.vnoise(u * 40, v * 12);
      }
    });
    E.tube(12, 4, u => [0.75 + 0.9 * u, 0.0, wave(0)], u => { const r = 0.026 * (1 - 0.85 * u) + 0.004; return [r, r]; }, 0, { alb: () => 0.95 });   // 긴 창 주둥이
    E.tube(8, 3, u => [0.75 + 0.32 * u, -0.045 - 0.01 * u, wave(0)], u => { const r = 0.014 * (1 - 0.8 * u) + 0.003; return [r, r]; }, 2, { alb: () => 0.8 });   // 짧은 아래턱
    // 큰 돛 윤곽 [x, 등 위 높이]: 실제 돛새치 사진에서 읽음. 앞 가장자리는 거의 수직, 앞쪽에 작은 봉우리, 가운데가 살짝 파이고, 몸 뒤쪽 1/3에서 가장 높음(몸통 두께의 약 2배)
    const SAIL = [[0.44, 0], [0.41, 0.45], [0.30, 0.56], [0.13, 0.42], [-0.10, 0.62], [-0.39, 0.78], [-0.60, 0.72], [-0.74, 0.46], [-0.83, 0]];
    const sailH = x => {
      for (let k = 0; k < SAIL.length - 1; k++) {
        const a = SAIL[k], b = SAIL[k + 1];
        if (x <= a[0] && x >= b[0]) { const f = (a[0] - x) / (a[0] - b[0]); return a[1] + (b[1] - a[1]) * f * f * (3 - 2 * f); }
      }
      return 0;
    };
    E.surf(big ? 44 : 28, big ? 14 : 10, big ? (u, v) => {                                                               // 점박이 돛 (큰 버전)
      const x = 0.44 - 1.27 * u, uu = (0.75 - x) / 1.85, yb = R(uu) * 0.95;
      return [x, yb + v * sailH(x) * sailUp, wave(uu) + 0.02 * Math.sin(t * 2 + u * 7) * v];
    } : (u, v) => {                                                                                                     // 점박이 돛
      const x = 0.55 - 1.25 * u, uu = (0.75 - x) / 1.85, yb = R(uu) * 0.95;
      return [x, yb + v * (0.14 + 0.62 * sailUp * Math.sin(PI * (0.1 + 0.9 * (1 - u))) * (1 - 0.3 * u)), wave(uu) + 0.02 * Math.sin(t * 2 + u * 7) * v];
    }, 0, { two: true, mat: (u, v) => !big && v > 0.3 ? 1 : 0, em: (u, v) => !big && v > 0.3 ? 0.2 + 0.25 * flash : 1,   // 큰 돛은 전부 몸 색 재질(발광색이 검정이라 발광 재질로 그리면 안 보임)
      alb: (u, v) => 0.6 + 0.5 * Math.pow(Math.abs(Math.cos(u * 28 + v * 3)), 4) - (A.vnoise(u * 26 + 3, v * 9) > 0.72 ? 0.45 : 0) });
    for (const sy of [1, -1]) E.surf(6, 6, (u, v) => {                                                                 // 둘째 등지느러미·뒷지느러미
      const x = -0.78 - 0.22 * u, uu = (0.75 - x) / 1.85;
      return [x - 0.08 * v, sy * (R(uu) + 0.14 * v * Math.sin(PI * (0.2 + 0.7 * u))), wave(uu)];
    }, 0, { two: true, alb: () => 0.8 });
    for (let k = 0; k < 6; k++) for (const sy of [1, -1]) {                                                            // 꼬리자루 잔지느러미
      const x = -1.0 - k * 0.06, uu = (0.75 - x) / 1.85;
      E.surf(2, 2, (u, v) => [x - 0.045 * v, sy * (R(uu) * 0.95 + 0.05 * (1 - v) * (1 - u * 0.3)), wave(uu) + (u - 0.5) * 0.01], 0, { two: true, alb: () => 0.9 });
    }
    const w1 = wave(1);
    E.surf(14, 14, (u, v) => {                                                                                         // 초승달 꼬리 (더 크게)
      const s2 = 2 * v - 1;
      return [-1.1 - 0.16 * u - 0.28 * Math.abs(s2) * u, s2 * 0.46 * Math.pow(u, 0.8), w1 + 0.03 * s2 * Math.sin(beat)];
    }, 0, { two: true, alb: (u, v) => 0.75 + 0.2 * Math.abs(Math.sin(v * 18)) });
    for (const sz of [-1, 1]) {
      E.surf(6, 8, (u, v) => [0.45 - 0.42 * u - 0.05 * v, -0.12 - 0.2 * u * (0.6 + v), sz * (0.08 + 0.3 * u)], 0, { two: true, alb: () => 0.8 });   // 가슴지느러미
      E.tube(10, 3, u => [0.28 - 0.55 * u, -0.17 - 0.4 * u + 0.03 * Math.sin(beat * 0.5 + u * 4), sz * (0.05 + 0.04 * u) + wave(u * 0.25)], () => [0.008, 0.008], 0, { alb: () => 0.9 });   // 가는 배지느러미 가닥
      E.ellip(0.64, 0.04, sz * 0.08, 0.05, 0.05, 0.03, 8, 2, { alb: () => 1.0 });                                      // 눈 테두리 (은빛)
      E.ellip(0.65, 0.04, sz * 0.1, 0.03, 0.03, 0.02, 6, 0, { alb: () => 0.03 });                                      // 눈동자
      E.tube(8, 3, u => [0.5 - 0.02 * u, 0.18 - 0.3 * u, sz * (R(0.1) * 0.62)], () => [0.008, 0.008], 0, { alb: () => 0.5 });   // 아가미덮개 가장자리
    }
  };

  // ---------- 산갈치 ----------
  // 길고 납작한 은빛 리본 몸통, 머리 위로 솟은 붉은 볏, 머리 쪽을 위로 세우고 천천히 물결침
  SH.oarfish = function (E, t) {
    const wave = u => 0.22 * Math.sin(t * 1.6 - u * 7) * (0.25 + u);
    const X = u => 0.4 - 4 * u, H = u => 0.2 * (1 - 0.75 * Math.pow(u, 0.8)) + 0.02;   // 띠 높이(몸 두께): 길이의 약 8%
    E.tube(70, 6, u => [X(u), 0, wave(u)], u => [H(u), 0.08 * (1 - 0.5 * u) + 0.015], 0, { alb: u => 0.95 + 0.25 * Math.sin(u * 70) * Math.sin(u * 17) - 0.3 * Math.pow(Math.max(0, Math.sin(u * 150)), 6) });   // 은빛 몸 + 세로 줄무늬
    E.surf(60, 3, (u, v) => [X(u), H(u) + 0.01 + v * 0.2 * (1 - 0.5 * u), wave(u)], 2, { two: true, alb: (u, v) => 0.6 + 0.4 * Math.pow(Math.abs(Math.sin(u * 220)), 2) });   // 붉은 등지느러미
    for (let k = 0; k < 13; k++) {                                    // 머리 위 붉은 볏
      const dz = (k - 6) * 0.01, ph = k * 0.9;
      E.tube(14, 3, u => [0.42 + 0.78 * u, 0.17 + 0.26 * u + 0.1 * u * Math.sin(t * 2 + u * 4 + ph), dz + 0.08 * u * Math.cos(t * 1.7 + ph) + wave(0)], u => { const r = 0.016 * (1 - 0.6 * u) + 0.005; return [r, r]; }, 2);
    }
    for (const sz of [-1, 1]) {                                       // 길게 늘어진 배지느러미 가닥
      const pc = u => [0.12 - 1.7 * u, -0.16 - 0.16 * u + 0.05 * Math.sin(t * 1.4 + u * 5 + sz), sz * (0.05 + 0.05 * u) + wave(u * 0.4)];
      E.tube(24, 3, pc, () => [0.01, 0.01], 0);
      const e = pc(1); E.ellip(e[0], e[1], e[2], 0.07, 0.03, 0.025, 6, 2);
    }
    for (const sz of [-1, 1]) E.ellip(0.3, 0.04, sz * 0.045, 0.055, 0.055, 0.025, 8, 0, { alb: () => 0.1 });
    E.ellip(0.44, -0.03, 0, 0.05, 0.05, 0.04, 6, 0, { alb: () => 0.5 });
    // 머리 디테일: 작은 입(앞으로 내밀 수 있는 턱), 큰 눈, 아가미덮개 가장자리
    const gape = Math.pow(Math.max(0, Math.sin(t * 0.5)), 6);
    E.ellip(0.47 + 0.03 * gape, -0.1 - 0.03 * gape, 0, 0.045, 0.03, 0.035, 6, 0, { alb: () => 0.7 });
    for (const sz of [-1, 1]) {
      E.ellip(0.36, 0.06, sz * 0.07, 0.065, 0.065, 0.02, 8, 0, { alb: () => 1.3 });
      E.ellip(0.37, 0.06, sz * 0.085, 0.035, 0.035, 0.02, 6, 0, { alb: () => 0.03 });
      E.tube(10, 3, u => [0.2 - 0.04 * u, 0.2 - 0.34 * u, sz * (0.08 + 0.02 * u)], () => [0.008, 0.008], 0, { alb: () => 0.6 });
    }
    for (let k = 0; k < 9; k++) {                                     // 등지느러미 가닥 끝에 붉은 방울
      const u = 0.06 + k * 0.1, x = X(u);
      E.ellip(x, H(u) + 0.2 * (1 - 0.5 * u) + 0.01, wave(u), 0.025, 0.025, 0.02, 5, 2);
    }
  };

  // ---------- 흡혈오징어 ----------
  // 공 모양 외투, 귀 모양 지느러미, 팔 사이를 잇는 우산 같은 막. 지느러미 기부·팔 끝·눈이 푸르게 빛남
  // opt.fl: 발광 세기 배율(커서가 다가오면 번쩍)
  SH.vampireSquid = function (E, t, opt = {}) {
    const fl = opt.fl == null ? 1 : opt.fl, flap = Math.sin(t * 2.4), pulse = 0.75 + 0.25 * Math.sin(t * 1.7);
    E.ellip(-0.38, 0.04, 0, 0.5, 0.44, 0.44, 22, 0, { alb: (u, v) => 0.7 + 0.2 * vnoise(u * 9, v * 7) });
    E.ellip(0.12, 0.03, 0, 0.3, 0.32, 0.32, 16, 0, { alb: () => 0.8 });
    for (const sz of [-1, 1]) {
      E.ellip(0.2, 0.14, sz * 0.3, 0.25, 0.26, 0.17, 14, 1, { em: () => 1.0 * fl });                                // 큰 눈
      E.surf(10, 10, (u, v) => { const a = v * PI; return [-0.42 + 0.16 * Math.cos(a) * u, 0.3 + 0.3 * u * Math.sin(a), sz * (0.42 + 0.17 * u * (1 + 0.35 * flap))]; }, 0, { two: true, alb: () => 0.85 });   // 귀 지느러미
      E.ellip(-0.42, 0.3, sz * 0.43, 0.11, 0.11, 0.11, 8, 1, { em: () => 1.1 * fl * pulse });                        // 지느러미 기부 발광
    }
    const rim = (th, s) => 0.28 + 0.5 * s * (1 - 0.62 * s) * (0.86 + 0.14 * Math.cos(8 * th));   // 끝이 모이는 망토
    E.surf(32, 10, (u, v) => { const th = u * TAU, r = rim(th, v) * (1 + 0.05 * Math.sin(t * 2 + 8 * th) * v); return [0.15 + 0.85 * v - 0.2 * v * v, r * Math.cos(th), r * Math.sin(th)]; }, 0, { two: true, alb: (u, v) => 0.45 + 0.4 * Math.pow(Math.abs(Math.cos(u * 8 * PI)), 5) });   // 팔 막
    for (let k = 0; k < 8; k++) {
      const th = (k + 0.5) / 8 * TAU, tip = rim(th, 1);
      E.line(10, u => [0.15 + 0.85 * u - 0.2 * u * u, rim(th, u) * Math.cos(th), rim(th, u) * Math.sin(th)], 0, 0.9);
      E.ellip(0.8, tip * Math.cos(th), tip * Math.sin(th), 0.045, 0.045, 0.045, 6, 1, { em: () => 1.1 * fl * (0.6 + 0.4 * Math.sin(t * 3 + k)) });   // 팔 끝 발광
    }
  };

  // ---------- 펠리컨장어 ----------
  // 작은 두개골 + 몸통보다 큰 아래턱. 7초 주기로 턱을 크게 벌려 막(턱 주머니)을 부풀렸다가 닫는다. 채찍 꼬리 끝에서 붉게 깜빡이는 빛.
  SH.gulper = function (E, t, opt = {}) {
    const fl = opt.fl == null ? 1 : opt.fl, sm = A.smooth;
    const ph = (t / 7) % 1;
    const open = sm(0.05, 0.3, ph) * (1 - sm(0.55, 0.85, ph));                        // 0 닫힘 ~ 1 활짝
    const th = 1.05 * open;                                                            // 턱이 아래로 벌어지는 각
    const tail = u => [-0.4 - 2.4 * u, 0.04 * Math.sin(u * 3), 0.22 * Math.sin(t * 2.2 - u * 6) * Math.pow(u, 1.3)];
    E.tube(40, 6, tail, u => { const r = 0.14 * Math.pow(1 - u, 1.3) + 0.012; return [r, r * 0.9]; }, 0, { alb: () => 0.85 });
    E.ellip(0.1, 0.07, 0, 0.5, 0.13, 0.19, 14, 0, { alb: () => 0.95 });                                               // 두개골·위턱
    const H = [-0.3, -0.02], L = 1.0, dir = [Math.cos(th), -Math.sin(th)];             // 턱 경첩, 아래턱 길이, 방향
    const lo = u => [H[0] + L * u * dir[0], H[1] + L * u * dir[1]];                    // 아래턱 중심선
    const up = u => [H[0] + 0.95 * u, 0.0];                                            // 위턱 가장자리
    for (const sz of [-1, 1]) {
      E.tube(16, 4, u => { const p = lo(u); return [p[0], p[1], sz * 0.11]; }, () => [0.035, 0.035], 0, { alb: () => 1.0 });   // 아래턱 뼈
      E.ellip(0.46, 0.14, sz * 0.12, 0.03, 0.03, 0.025, 6, 0, { alb: () => 0.12 });                                       // 작은 눈
    }
    // 턱 사이를 잇는 막 + 아래로 늘어지는 주머니(벌릴수록 부풀음)
    E.surf(16, 12, (u, v) => {
      const a = lo(u), b = up(u), x = a[0] + (b[0] - a[0]) * v, y = a[1] + (b[1] - a[1]) * v;
      const sag = (0.1 + 0.3 * open) * Math.sin(PI * u) * Math.sin(PI * (1 - v)) ;
      return [x, y - sag, 0.11 * Math.sin(PI * v) * (0.3 + 0.7 * open) * Math.sin(PI * Math.min(1, u * 1.1 + 0.05)) * 2.2];
    }, 2, { two: true, alb: () => 0.85 });
    E.surf(16, 12, (u, v) => {                                                          // 반대쪽(−z) 막
      const a = lo(u), b = up(u), x = a[0] + (b[0] - a[0]) * v, y = a[1] + (b[1] - a[1]) * v;
      const sag = (0.1 + 0.3 * open) * Math.sin(PI * u) * Math.sin(PI * (1 - v));
      return [x, y - sag, -0.11 * Math.sin(PI * v) * (0.3 + 0.7 * open) * Math.sin(PI * Math.min(1, u * 1.1 + 0.05)) * 2.2];
    }, 2, { two: true, alb: () => 0.85 });
    const tp = lo(1);                                                                    // 아래턱 끝의 작은 이빨 띠
    E.ellip(tp[0], tp[1], 0, 0.05, 0.035, 0.1, 6, 0, { alb: () => 1.1 });
    const e = tail(1), glow = (0.55 + 0.55 * Math.pow(Math.max(0, Math.sin(t * 4.5)), 3)) * fl;
    E.ellip(e[0] - 0.04, e[1], e[2], 0.13, 0.11, 0.11, 10, 1, { em: () => 1.7 * glow });
    E.line(24, u => tail(0.78 + 0.22 * u), 1, u => 1.0 * glow * (0.3 + 0.7 * u));
  };

  // ---------- 남극크릴 군집 ----------
  // 수십 마리의 작은 새우가 같은 방향으로 헤엄치는 무리. 몸은 살짝 휘고 배에 푸른 발광점 두 개
  SH.krill = function (E, t) {
    const N = 64, h = A.hash;
    const swell = 1 + 0.08 * Math.sin(t * 0.7);                                                                       // 무리 전체가 숨쉬듯 부풂
    for (let k = 0; k < N; k++) {
      const a = h(k, 1), b = h(k, 2), c = h(k, 3), d = h(k, 4);
      const r = Math.pow(a, 0.6);                                                                                   // 가운데가 더 촘촘
      const ang = b * TAU, ph = d * TAU;
      const cx = (1.5 * r * Math.cos(ang) + 0.1 * Math.sin(t * 0.8 + ph)) * swell;
      const cy = (0.8 * r * Math.sin(ang) + 0.07 * Math.sin(t * 0.9 + ph * 1.3)) * swell;
      const cz = (1.0 * (c - 0.5) * 2 * Math.sqrt(1 - r * r * 0.7) + 0.08 * Math.cos(t * 0.7 + ph)) * swell;
      const psi = 0.35 * Math.sin(t * 0.5 + ph), L = 0.17, kick = Math.sin(t * 6 + ph);
      const cu = u => [cx + L * (0.5 - u) * Math.cos(psi), cy + L * (0.5 - u) * Math.sin(psi) - 0.045 * Math.sin(PI * u) * (1 - 0.4 * kick), cz + 0.02 * kick * u];
      E.line(5, cu, 0, 0.95);
      const e = cu(0.05); E.pt(e[0], e[1] + 0.01, e[2], 0, 0, 1, 2, 0.8, true);                                       // 큰 눈 (밝은 점)
      for (const q of [0.35, 0.6]) { const g = cu(q); E.pt(g[0], g[1] - 0.025, g[2], 0, -1, 0, 1, 1.1 * (0.6 + 0.4 * Math.sin(t * 2.5 + ph + q * 4)), true); }   // 배 발광점
    }
  };

  // ---------- 얼룩매가오리 ----------
  // 짙은 등에 흰 점무늬, 흰 배, 큰 날개짓(몸 쪽에서 날개 끝으로 퍼지는 물결) 후 활강하는 리듬, 오리 부리 주둥이, 채찍처럼 긴 꼬리
  SH.eagleRay = function (E, t) {
    const sm = A.smooth;
    const ph = t * 1.05, power = 0.18 + 0.82 * sm(-0.3, 0.55, Math.sin(t * 0.19));                                    // 힘차게 젓는 시기 / 날개를 펴고 활강하는 시기
    const by = 0.06 * power * Math.sin(ph + 0.7);                                                                    // 날갯짓에 따라 몸 전체가 오르내림
    const flap = a => (0.55 * power * Math.sin(ph - Math.abs(a) * 2.0) + 0.1 * Math.sin(t * 0.8 + a * 2)) * Math.pow(Math.abs(a), 1.3);
    const wing = (s, v) => {                                                                                         // s: -1..1(좌우), v: 0..1(앞→뒤)
      const as = Math.abs(s), xle = 0.34 - 0.5 * as, xte = -0.38 - 0.2 * as * as + 0.05 * Math.sin(as * 22) * v;       // 뒷가장자리 살짝 물결
      return [xle + v * (xte - xle), by + flap(s) - 0.05 * v * Math.abs(flap(s)) * 3, s * 1.1];                   // 뒷가장자리는 날갯짓에 늦게 따라옴
    };
    const spots = (u, v) => {
      const gu = Math.cos(u * 30) * Math.cos(v * 22), r = A.vnoise(u * 31 + 5, v * 24);
      return 0.72 + 0.18 * A.vnoise(u * 9, v * 6) + (gu > 0.82 && r > 0.35 ? 0.95 : 0);                               // 줄맞춘 흰 점
    };
    const thick = (u, v, k) => k * Math.sin(PI * v) * (1 - Math.pow(Math.abs(2 * u - 1), 2.2));
    E.surf(32, 16, (u, v) => { const p = wing(2 * u - 1, v); return [p[0], p[1] + thick(u, v, 0.09), p[2]]; }, 0, { alb: spots });                       // 등
    E.surf(32, 16, (u, v) => { const p = wing(2 * u - 1, v); return [p[0], p[1] - thick(u, v, 0.05), p[2]]; }, 2, { flip: true, alb: () => 0.95 });      // 흰 배
    E.ellip(0.52, by + 0.03, 0, 0.21, 0.1, 0.16, 12, 0, { alb: () => 0.9 });                                       // 머리
    for (const sz of [-1, 1]) {
      E.ellip(0.47, by + 0.06, sz * 0.26, 0.05, 0.05, 0.05, 6, 0, { alb: () => 0.12 });                           // 옆으로 툭 튀어나온 눈
      E.ellip(0.47, by + 0.06, sz * 0.24, 0.07, 0.07, 0.06, 6, 2, { alb: () => 0.8 });
    }
    E.surf(8, 6, (u, v) => [0.66 + 0.22 * u, by + 0.0 - 0.02 * u, (v - 0.5) * 0.3 * (1 - 0.25 * u)], 0, { two: true, alb: () => 0.8 });                // 오리 부리 주둥이
    const tc = u => [-0.34 - 2.0 * u, by * (1 - u) - 0.02 - 0.03 * u + 0.1 * Math.sin(ph - u * 6) * u, 0.18 * Math.sin(t * 0.6 - u * 4.5) * u];      // 날갯짓·몸의 물결에 따라 휘는 긴 꼬리
    E.tube(26, 4, tc, u => { const r = 0.03 * (1 - 0.85 * u) + 0.007; return [r, r]; }, 0, { alb: () => 0.7 });
    E.tube(4, 3, u => [-0.4 - 0.22 * u, by - 0.03, 0], u => [0.05 * (1 - u) + 0.01, 0.03], 2, { alb: () => 0.9 });
  };

  // ---------- 붉은바다거북 ----------
  // 방패 무늬 등갑, 큰 머리와 부리(목을 늘렸다 줄이며 고개를 듦), 날개처럼 크게 젓는 앞지느러미(끝이 늦게 따라옴), 번갈아 젓는 뒷지느러미
  SH.loggerhead = function (E, t) {
    const sp = t * 0.97, stroke = Math.sin(sp), fa = 0.78 * stroke;                                                  // 앞지느러미 젓는 각
    const by = 0.05 * Math.sin(sp - 0.9);                                                                            // 젓는 박자에 맞춰 몸이 오르내림
    const neck = 0.06 * Math.sin(sp - 0.4), headY = 0.04 + 0.05 * Math.sin(sp + 0.6);                                // 목 늘어남, 고개 까딱
    const shell = (u, v) => {
      const th = u * TAU, ph = v * PI, c = Math.cos(th);
      return [0.6 * c * Math.sin(ph) * (c < 0 ? 0.9 : 1), by + 0.3 * Math.cos(ph) * (Math.cos(ph) > 0 ? 1 : 0.35), 0.44 * Math.sin(th) * Math.sin(ph)];
    };
    E.surf(44, 26, shell, 0, {
      mat: (u, v, p) => p[1] - by < 0.02 ? 2 : 0,                                                                    // 배판은 밝은 크림색
      alb: (u, v) => {
        const e = Math.min(Math.abs(Math.sin(PI * (u * 8 + v * 2.2))), Math.abs(Math.sin(PI * v * 7))), rim = v > 0.42 ? 0.35 : 1;
        return (0.35 + 0.8 * Math.min(1, e * 3.5)) * rim + 0.12 * A.vnoise(u * 14, v * 14) + (A.vnoise(u * 44 + 3, v * 30) > 0.86 ? 0.35 : 0);   // 방패 틈은 어둡게 + 따개비 점
      }
    });
    E.ellip(0.82 + neck, by + headY, 0, 0.22, 0.16, 0.15, 12, 0, { alb: (u, v) => 0.95 + 0.2 * A.vnoise(u * 20, v * 20) });   // 큰 머리 (목 늘어남)
    E.tube(8, 4, u => [0.58 + 0.2 * u + neck * u, by + 0.02 + headY * u, 0], u => [0.15, 0.15], 0, { alb: () => 0.85 });  // 목
    E.ellip(0.99 + neck, by + headY - 0.03, 0, 0.1, 0.075, 0.11, 8, 2, { alb: () => 0.75 });                       // 부리
    for (const sz of [-1, 1]) {
      E.ellip(0.9 + neck, by + headY + 0.08, sz * 0.13, 0.05, 0.05, 0.03, 6, 2, { alb: () => 0.9 });             // 눈 테두리
      E.ellip(0.91 + neck, by + headY + 0.08, sz * 0.15, 0.03, 0.03, 0.02, 5, 0, { alb: () => 0.03 });            // 눈동자
      E.surf(12, 12, (u, v) => {                                                                                   // 긴 앞지느러미: 끝이 늦게 따라오며 휘고 비틀림
        const w = 0.28 * Math.sin(PI * (0.1 + 0.9 * u)), lag = Math.sin(sp - 1.3 * u) * 0.78;
        const ang = fa * (1 - u) + lag * u;
        return [0.42 - 0.4 * u - v * w - 0.05 * u * Math.abs(stroke), by - 0.06 + 1.0 * u * Math.sin(ang) * 0.85 + 0.03 * Math.sin(v * 3), sz * (0.38 + 1.0 * u * Math.cos(ang))];
      }, 0, { two: true, alb: (u, v) => 0.75 + 0.3 * Math.abs(Math.sin(v * 16)) * (u > 0.1 ? 1 : 0.2) + 0.15 * A.vnoise(u * 18, v * 18) });
      const rs = Math.sin(sp * 1.0 + (sz > 0 ? 0 : PI));                                                           // 뒷지느러미는 좌우 번갈아
      E.surf(6, 6, (u, v) => [-0.5 - 0.22 * u - v * 0.14, by - 0.08 - 0.12 * u * (0.5 + rs), sz * (0.27 + 0.3 * u)], 0, { two: true, alb: () => 0.75 });
    }
    E.tube(6, 3, u => [-0.6 - 0.14 * u, by - 0.02 + 0.02 * Math.sin(sp * 0.5 - u * 3), 0.03 * Math.sin(sp * 0.7)], u => [0.04 * (1 - 0.6 * u), 0.04], 0, { alb: () => 0.75 });   // 짧은 꼬리
  };

  // ---------- 황다랑어 ----------
  // 굵은 방추형 몸(짙은 푸른 등·은빛 배·노란 옆줄), 배의 옅은 세로 줄무늬, 낫처럼 길게 자란 노란 제2등지느러미·뒷지느러미,
  // 꼬리자루 노란 잔지느러미 열과 가는 가로 융기, 초승달 꼬리, 큰 눈·아가미덮개·입 선, 접어 넣은 가슴지느러미
  SH.yellowfin = function (E, t) {
    const sm = A.smooth, beat = t * 3.4;
    const wave = u => 0.1 * Math.sin(beat - u * 5) * Math.pow(u, 2) + 0.02 * Math.sin(t * 0.6 - u * 2);               // 몸은 뻣뻣, 꼬리자루만 빠르게
    const X = u => 0.95 - 2.0 * u;
    const R = u => 0.25 * Math.pow(Math.sin(PI * (0.03 + 0.97 * Math.min(u * 1.6, 0.5))), 0.62) * Math.pow(1 - u, 0.85) + 0.012;   // 앞이 뭉툭하고 굵은 방추형
    const lat = (u, v) => Math.abs(Math.cos(v * TAU)) < 0.14 && u > 0.14 && u < 0.86;
    E.surf(60, 24, bodySurf(X, R, wave, 1, 0.92, 0.82), 0, {
      mat: (u, v) => { const c = Math.cos(v * TAU); return c < -0.3 ? 2 : lat(u, v) ? 1 : 0; },                       // 은빛 배, 노란 옆줄
      em: (u, v) => lat(u, v) ? 0.5 + 0.15 * Math.sin(t * 1.2 + u * 9) : 1,
      alb: (u, v) => { const c = Math.cos(v * TAU);
        if (c < -0.3) return 0.88 + 0.15 * A.vnoise(u * 24, v * 8) + 0.22 * Math.pow(Math.abs(Math.sin(u * 46 + 0.6)), 10) * (c < -0.55 ? 1 : 0.4);   // 배의 옅은 세로 줄무늬
        return 0.78 + 0.18 * A.vnoise(u * 30, v * 10) + (c > 0.35 ? 0.14 * Math.sin(u * 110 + v * 6) : 0) + (lat(u, v) ? 0.3 : 0); }
    });
    E.ellip(0.8, -0.04, 0, 0.22, 0.12, 0.12, 8, 2, { alb: () => 0.95 });                                              // 아래턱 쪽 은빛
    E.tube(8, 4, u => [0.88 + 0.1 * u, -0.02 - 0.01 * u, 0], u => [0.04 * (1 - 0.5 * u), 0.04], 0, { alb: () => 0.85 });     // 뾰족한 주둥이 끝
    E.tube(10, 3, u => [0.9 + 0.02 * u - 0.2 * u * u, -0.06 - 0.025 * u, 0.0], () => [0.008, 0.07], 0, { alb: () => 0.12 });   // 입 선
    E.surf(8, 8, (u, v) => { const x = 0.34 - 0.42 * u, uu = (0.95 - x) / 2.0; return [x - 0.14 * v * (1 - 0.3 * u), R(uu) * 0.95 + v * 0.17 * Math.sin(PI * (0.1 + 0.8 * (1 - u))), wave(uu)]; }, 0, { two: true, alb: (u, v) => 0.55 + 0.2 * Math.abs(Math.sin(u * 20)) });   // 제1등지느러미(짙은 푸른)
    for (const sy of [1, -1]) {                                                                                         // 길게 자란 제2등지느러미·뒷지느러미 (노란 낫)
      E.surf(18, 10, (u, v) => {
        const x = -0.1 - 0.52 * u, uu = (0.95 - x) / 2.0, h = 0.36 * Math.pow(1 - u, 1.6) + 0.05;
        return [x - 0.4 * v * (1 - u) - 0.1 * v * v, sy * (R(uu) * 0.95 + v * h), wave(uu)];
      }, 1, { two: true, em: () => 0.55, alb: (u, v) => 0.85 + 0.2 * Math.abs(Math.sin(u * 44)) * (1 - 0.4 * v) });
    }
    for (let k = 0; k < 9; k++) for (const sy of [1, -1]) {                                                             // 꼬리자루 노란 잔지느러미 열
      const x = -0.68 - k * 0.07, uu = (0.95 - x) / 2.0;
      E.surf(2, 2, (u, v) => [x - 0.055 * v, sy * (R(uu) * 0.92 + 0.06 * (1 - v)), wave(uu) + (u - 0.5) * 0.012], 1, { two: true, em: () => 0.6, alb: () => 0.95 });
    }
    E.tube(8, 4, u => [-1.0 - 0.1 * u, 0.0, wave(0.97)], u => [0.015, 0.09], 0, { alb: () => 0.55 });                    // 꼬리자루 가로 융기
    const w1 = wave(1);
    E.surf(16, 16, (u, v) => { const s2 = 2 * v - 1; return [-1.05 - 0.16 * u - 0.32 * Math.abs(s2) * u, s2 * 0.46 * Math.pow(u, 0.8), w1 + 0.045 * s2 * Math.sin(beat)]; }, 0, { two: true, alb: (u, v) => 0.62 + 0.25 * Math.abs(Math.sin(v * 18)) });   // 초승달 꼬리
    for (const sz of [-1, 1]) {
      E.surf(8, 8, (u, v) => [0.42 - 0.46 * u - 0.07 * v, -0.15 - 0.2 * u * (0.5 + v) + 0.015 * Math.sin(t * 1.3 + sz), sz * (0.19 + 0.1 * u)], 0, { two: true, alb: () => 0.7 });   // 가슴지느러미
      E.surf(5, 5, (u, v) => [0.0 - 0.1 * u, -R(0.5) * 0.92 - 0.05 * u, sz * (0.05 + 0.06 * v)], 0, { two: true, alb: () => 0.6 });   // 배지느러미
      E.ellip(0.72, 0.04, sz * 0.14, 0.07, 0.07, 0.04, 10, 2, { alb: () => 1.0 });                                      // 눈 테두리
      E.ellip(0.73, 0.04, sz * 0.165, 0.045, 0.045, 0.025, 8, 0, { alb: () => 0.03 });
      E.tube(10, 3, u => [0.5 - 0.06 * u * u, 0.17 - 0.3 * u, sz * (0.1 + 0.09 * Math.sin(PI * u) * 0.5 + 0.03)], () => [0.007, 0.007], 0, { alb: () => 0.45 });   // 아가미덮개 가장자리
    }
  };

  // ---------- 은도끼고기 ----------
  // 도끼날처럼 깊고 얇은 거울 몸, 위를 향한 관 모양 눈, 배를 따라 줄지은 푸른 발광점(그림자 지우기), 작은 꼬리
  SH.hatchetfish = function (E, t) {
    const wave = u => 0.04 * Math.sin(t * 2.2 - u * 5) * u * u;
    const X = u => 0.62 - 1.32 * u;
    const R = u => 0.34 * Math.sqrt(Math.sin(PI * (0.05 + 0.95 * Math.min(u * 1.5, 0.5)))) * Math.pow(1 - u, 0.9) + 0.02;
    const shimmer = 0.5 + 0.5 * Math.sin(t * 0.9);
    E.surf(40, 22, bodySurf(X, R, wave, 0.7, 1.35, 0.16), 0, {
      mat: (u, v) => Math.cos(v * TAU) < -0.55 ? 2 : 0,
      alb: (u, v) => 0.95 + 0.4 * Math.pow(Math.abs(Math.sin(u * 14 + v * 5 + t * 0.8)), 4) * (0.4 + 0.6 * shimmer) + 0.2 * A.vnoise(u * 20, v * 12)   // 거울처럼 번쩍임
    });
    for (let k = 0; k < 12; k++) {                                                                                      // 배 발광점 열
      const u = 0.18 + k * 0.045, x = X(u), r = R(u) * 1.35 * 0.97;
      E.ellip(x, -r, wave(u) + 0.045, 0.026, 0.026, 0.02, 5, 1, { em: () => 1.2 * (0.7 + 0.3 * Math.sin(t * 1.8 + k * 0.5)) });
      E.ellip(x, -r, wave(u) - 0.045, 0.026, 0.026, 0.02, 5, 1, { em: () => 1.2 * (0.7 + 0.3 * Math.sin(t * 1.8 + k * 0.5 + 1)) });
    }
    for (let k = 0; k < 5; k++) E.ellip(X(0.55 + k * 0.07), -R(0.55 + k * 0.07) * 0.5, wave(0.6) + 0.07, 0.02, 0.02, 0.015, 4, 1, { em: () => 0.8 });   // 옆구리 점
    for (const sz of [-1, 1]) {
      E.tube(6, 4, u => [0.4 + 0.03 * u, 0.12 + 0.14 * u, sz * 0.06], () => [0.05, 0.05], 0, { alb: () => 1.2 });         // 위를 향한 관 모양 눈
      E.ellip(0.43, 0.27, sz * 0.06, 0.04, 0.03, 0.04, 6, 0, { alb: () => 0.04 });
    }
    E.tube(6, 3, u => [0.62 + 0.06 * u, -0.12 + 0.08 * u, 0], () => [0.03, 0.04], 0, { alb: () => 0.8 });               // 위로 휜 입
    E.surf(6, 6, (u, v) => { const x = 0.0 - 0.3 * u, uu = (0.62 - x) / 1.32; return [x - 0.05 * v, R(uu) * 0.6 + 0.1 * v * (1 - u), wave(uu)]; }, 0, { two: true, alb: () => 0.7 });   // 등지느러미
    E.surf(6, 6, (u, v) => { const x = 0.15 - 0.4 * u, uu = (0.62 - x) / 1.32; return [x - 0.04 * v, -R(uu) * 1.3 - 0.07 * v * (1 - u), wave(uu)]; }, 0, { two: true, alb: () => 0.7 });   // 뒷지느러미
    const w1 = wave(1);
    E.surf(8, 8, (u, v) => { const s2 = 2 * v - 1; return [-0.72 - 0.12 * u - 0.1 * Math.abs(s2) * u, s2 * 0.14 * u, w1]; }, 0, { two: true, alb: () => 0.75 });   // 작은 꼬리
    for (const sz of [-1, 1]) E.surf(4, 4, (u, v) => [0.25 - 0.1 * u, -0.1 - 0.08 * u + 0.02 * Math.sin(t * 6 + sz), sz * (0.05 + 0.1 * u)], 0, { two: true, alb: () => 0.8 });   // 파닥이는 가슴지느러미
  };

  // ---------- 투구빗해파리 ----------
  // 투명한 젤리 몸통(위: 평형기 점, 가운데: 소화관), 몸을 따라 달린 8줄 빗줄(섬모가 차례로 박동하며 빛이 달려 내려감),
  // 아래로 넓게 펼쳐진 두 장의 구강엽(가장자리가 주름지며 천천히 펄럭임), 입 옆에서 나풀대는 귓바퀴 리본
  SH.ctenophore = function (E, t, fl = 1) {
    const sm = A.smooth, flap = Math.sin(t * 0.85), flap2 = Math.sin(t * 0.85 - 0.8);
    const R = v => 0.36 * Math.pow(Math.sin(PI * (0.04 + 0.92 * v)), 0.72) * (1 + 0.18 * v) + 0.01;      // 위가 둥근 몸통 단면
    const Y = v => 0.55 - 1.05 * v;
    const squeeze = 1 - 0.05 * flap;
    const gel = (u, v) => 0.1 + 0.07 * A.vnoise(u * 12, v * 9 + t * 0.2);
    E.surf(40, 20, (u, v) => { const th = u * TAU, r = R(v) * squeeze; return [r * Math.cos(th), Y(v), r * 0.9 * Math.sin(th)]; }, 1, {
      flip: false, em: (u, v) => (gel(u, v) + 0.14 * Math.pow(Math.abs(Math.cos(u * PI * 4 + 0.4)), 14)) * fl     // 투명한 몸통: 희미한 윤곽
    });
    E.tube(8, 4, u => [0.0, 0.4 - 0.85 * u, 0.0], u => [0.045 * (1 - 0.3 * u), 0.04], 1, { em: () => 0.38 * fl });       // 가운데 소화관
    E.ellip(0.0, 0.57, 0, 0.05, 0.035, 0.05, 6, 1, { em: () => (0.9 + 0.5 * Math.sin(t * 3)) * fl });                  // 평형기
    for (let k = 0; k < 8; k++) {                                                                                      // 빗줄 8개
      const th = (k + 0.5) / 8 * TAU, ph = k * 0.45;
      E.line(46, u => { const v = 0.1 + 0.68 * u, r = R(v) * squeeze * 1.03; return [r * Math.cos(th), Y(v), r * 0.9 * Math.sin(th)]; }, 1,
        u => (0.28 + 1.4 * Math.pow(0.5 + 0.5 * Math.sin(u * 16 - t * 6.5 + ph), 4) * (0.45 + 0.55 * sm(-0.3, 0.8, Math.sin(t * 0.4 + k)))) * fl);   // 박동하는 섬모 물결
    }
    for (const sz of [-1, 1]) {                                                                                         // 구강엽 두 장
      const f = sz > 0 ? flap : flap2;
      E.surf(26, 18, (u, v) => {
        const w = (v - 0.5) * 2, len = 0.95 + 0.1 * f, rw = 0.5 * (0.5 + 0.9 * Math.sin(PI * Math.min(1, u * 1.15)) * (1 - 0.15 * u));
        const spread = 0.2 + 0.45 * u * (1 + 0.28 * f), ruffle = 0.035 * Math.sin(w * 9 + u * 6 - t * 1.8) * u * u;
        return [w * rw * 0.9, -0.48 - len * u * (1 - 0.18 * Math.abs(w)) + ruffle, sz * (0.14 + spread * u) * (1 + 0.1 * Math.abs(w) * u)];
      }, 1, {
        two: true,
        em: (u, v) => (0.14 + 0.5 * Math.pow(Math.abs(v - 0.5) * 2, 2.5) * u + 0.7 * Math.pow(u, 6) + 0.12 * A.vnoise(u * 10, v * 14 + t * 0.4)) * fl   // 가장자리와 끝이 밝음
      });
    }
    for (const sx of [-1, 1]) E.tube(14, 3, u => [sx * (0.14 + 0.08 * u) + 0.06 * Math.sin(t * 1.6 - u * 5) * u, -0.46 - 0.62 * u, 0.0 + 0.1 * Math.sin(t * 1.2 + u * 4 + sx)], u => [0.016 * (1 - 0.6 * u) + 0.004, 0.014], 2,
      { em: u => (0.5 + 0.5 * (1 - u)) * fl });                                                                           // 입 옆 귓바퀴 리본
  };

  // ---------- 초심해옆새우 (무리) ----------
  // 굽은 등과 마디, 줄지은 다리, 긴 더듬이를 가진 작은 새우 닮은 청소부 7마리가 느슨하게 모여 떠다님
  SH.hadalAmphipod = function (E, t) {
    const N = 5;
    for (let n = 0; n < N; n++) {
      const sd = n * 1.7 + 0.5, ang = A.hash(n, 3) * TAU + 0.35 * Math.sin(t * 0.3 + sd), s = 1.0 + 0.5 * A.hash(n, 9);
      const ox = (A.hash(n, 1) - 0.5) * 3.4 + 0.18 * Math.sin(t * 0.35 + sd), oy = (A.hash(n, 2) - 0.5) * 2.0 + 0.14 * Math.sin(t * 0.5 + sd * 2), oz = (A.hash(n, 5) - 0.5) * 1.6 + 0.12 * Math.cos(t * 0.3 + sd);
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const T = p => [ox + s * (p[0] * ca - p[2] * sa), oy + s * p[1], oz + s * (p[0] * sa + p[2] * ca)];
      const c = u => { const a = (u - 0.5) * 2.6; return T([0.42 * Math.sin(a), 0.4 * Math.cos(a) - 0.25, 0.015 * Math.sin(t * 1.5 + u * 4 + sd)]); };
      E.tube(24, 6, c, u => { const r = (0.065 * Math.pow(Math.sin(PI * (0.08 + 0.84 * u)), 0.6) + 0.015) * s; return [r, r * 0.85]; }, 0, { alb: u => 0.55 + 0.4 * Math.pow(Math.abs(Math.sin(u * PI * 8)), 0.5) });
      for (let k = 0; k < 6; k++) {                                                                                     // 줄지은 다리(헤엄칠 때 차례로 저음)
        const u = 0.18 + k * 0.12, p = c(u), ph = t * 3.0 + k * 0.9 + sd;
        for (const sz of [-1, 1]) {
          const d = [0.05 * Math.sin(ph), -0.3 + 0.05 * Math.max(0, Math.sin(ph)), sz * 0.12];
          E.tube(4, 3, w => [p[0] + (d[0] * ca - d[2] * sa) * s * w * 1.3, p[1] + d[1] * s * w, p[2] + (d[0] * sa + d[2] * ca) * s * w * 1.3], w => { const r = 0.016 * (1 - 0.5 * w) * s + 0.004; return [r, r]; }, 2);
        }
      }
      const h = c(1);
      for (const sz of [-1, 1]) E.line(14, u => { const q = [0.45 * u, 0.06 * u + 0.03 * Math.sin(t * 1.3 + u * 5 + sd), sz * (0.05 + 0.18 * u)], w = T([0.42 * Math.sin(1.3) + q[0], 0.4 * Math.cos(1.3) - 0.25 + q[1], q[2]]); return w; }, 0);   // 더듬이
      const q0 = c(0);
      E.surf(4, 4, (u, v) => [q0[0] - 0.12 * u * ca * s, q0[1] - 0.03 * u * s + 0.01 * v, q0[2] + 0.12 * u * sa * s + (v - 0.5) * 0.08 * s], 2, { two: true, alb: () => 0.6 });   // 꼬리 부속지
    }
  };

  // ---------- 초심해부유해삼 ----------
  // 분홍 자주색 반투명 몸, 앞쪽 몸을 두른 넓은 막(베일)을 파도치듯 펄럭여 떠다님, 막 가장자리 돌기, 입 촉수, 뒤로 길게 끌리는 꼬리
  SH.swimCucumber = function (E, t) {
    const beat = t * 1.5, pulse = Math.sin(beat);
    const wave = u => 0.07 * Math.sin(beat - u * 4) * u + 0.02 * Math.sin(t * 0.5);
    const X = u => 0.5 - 1.6 * u;
    const R = u => 0.2 * Math.sqrt(Math.sin(PI * (0.06 + 0.94 * Math.min(u * 1.6, 0.5)))) * Math.pow(1 - u, 0.8) + 0.012;
    E.surf(36, 18, bodySurf(X, R, wave, 0.9, 1.0, 0.9), 0, { alb: (u, v) => 0.6 + 0.3 * vnoise(u * 12, v * 8 + t * 0.1), mat: (u, v) => Math.cos(v * TAU) < -0.3 ? 2 : 0 });
    E.surf(40, 16, (u, v) => {                                                                                          // 앞쪽 몸을 두른 넓은 막
      const th = u * TAU, rad = 0.16 + 0.62 * Math.pow(v, 0.85) * (1 + 0.1 * pulse), rip = 0.07 * Math.sin(th * 6 - beat * 1.2) * v * v;
      return [0.42 - 0.45 * v * (1 - 0.25 * pulse) + rip, rad * Math.cos(th) * 0.75 - 0.06 * v, rad * Math.sin(th)];
    }, 0, { two: true, alb: (u, v) => 0.4 + 0.4 * Math.pow(Math.abs(Math.cos(u * PI * 9)), 3) * v + 0.25 * vnoise(u * 14, v * 6) });
    for (let k = 0; k < 18; k++) {                                                                                      // 막 가장자리 돌기
      const th = k / 18 * TAU, rad = 0.78 * (1 + 0.1 * pulse), x = 0.42 - 0.45 * (1 - 0.25 * pulse) + 0.07 * Math.sin(th * 6 - beat * 1.2);
      E.tube(4, 3, u => [x - 0.1 * u, rad * Math.cos(th) * 0.75 - 0.06 - 0.12 * u, rad * Math.sin(th) + 0.02 * Math.sin(t * 2 + k) * u], u => { const r = 0.03 * (1 - 0.6 * u) + 0.007; return [r, r]; }, 2);
    }
    for (let k = 0; k < 8; k++) {                                                                                       // 입 촉수
      const th = k / 8 * TAU;
      E.tube(6, 3, u => [0.52 + 0.22 * u, 0.1 * Math.cos(th) * (0.5 + u) + 0.03 * Math.sin(t * 2 + k) * u, 0.1 * Math.sin(th) * (0.5 + u)], u => { const r = 0.02 * (1 - 0.6 * u) + 0.006; return [r, r]; }, 2);
    }
    for (const sy of [1, -1]) E.surf(20, 3, (u, v) => { const uu = 0.12 + 0.55 * u; return [X(uu), sy * (R(uu) * 0.9 + v * 0.09 * Math.sin(PI * u)), wave(uu)]; }, 0, { two: true, alb: () => 0.65 });   // 등·배 가장자리 주름
    E.tube(24, 5, u => [-1.1 - 0.7 * u, 0.02 + 0.06 * Math.sin(beat - u * 3 - 3) * u, 0.07 * Math.sin(beat * 0.7 - u * 3) * u], u => { const r = 0.045 * (1 - 0.85 * u) + 0.006; return [r, r]; }, 2, { alb: () => 0.7 });   // 끌리는 꼬리
  };

  // ---------- 바다천사 ----------
  // 투명한 방추형 몸, 속에 비치는 주황빛 장기, 머리 앞의 빨간 촉수(구강 돌기), 하늘을 나는 듯 위아래로 팔랑이는 두 장의 날개 발
  SH.seaAngel = function (E, t) {
    const fl = t * 3.4;
    const X = u => 0.5 - 1.0 * u, R = u => 0.22 * Math.pow(Math.sin(PI * (0.1 + 0.8 * u)), 0.7) * (1 - 0.3 * u) + 0.012;
    const wave = u => 0.035 * Math.sin(t * 1.6 - u * 4) * u + 0.02 * Math.sin(fl * 0.5) * u;
    E.surf(32, 14, bodySurf(X, R, wave, 1, 1, 0.9), 0, { alb: (u, v) => 0.5 + 0.18 * vnoise(u * 8, v * 6) });
    E.ellip(-0.05, 0, 0.0, 0.26, 0.12, 0.12, 10, 2, { alb: (u, v) => 1.1 + 0.3 * vnoise(u * 9, v * 7) });          // 비치는 주황빛 장기
    E.ellip(0.52, 0.0, 0, 0.1, 0.09, 0.09, 8, 0, { alb: () => 0.7 });                                                  // 머리
    for (let k = 0; k < 6; k++) {                                                                                     // 구강 돌기(빨간 촉수)
      const a = k / 6 * TAU;
      E.tube(6, 3, u => [0.58 + 0.22 * u, 0.05 * Math.cos(a) * (0.6 + u) + 0.02 * Math.sin(t * 2 + k) * u, 0.05 * Math.sin(a) * (0.6 + u)], u => { const r = 0.017 * (1 - 0.4 * u) + 0.004; return [r, r]; }, 2);
    }
    for (const sz of [-1, 1]) {
      E.ellip(0.55, 0.04, sz * 0.07, 0.02, 0.02, 0.015, 5, 0, { alb: () => 0.04 });                                  // 점 눈
      E.surf(12, 10, (u, v) => {                                                                                      // 날개 발: 몸 쪽에서 끝으로 번지는 물결
        const ang = 0.65 * Math.sin(fl - 1.3 * u) + 0.1, len = 0.85 * u * (1 + 0.1 * Math.sin(fl - 2));
        return [0.32 - v * 0.46 * (1 - 0.3 * u), 0.01 + len * Math.sin(ang), sz * (0.1 + len * Math.cos(ang))];
      }, 0, { two: true, alb: (u, v) => 0.55 + 0.35 * Math.pow(Math.abs(Math.sin(v * 9 + u * 3)), 3) });
    }
    E.tube(6, 3, u => [-0.5 - 0.15 * u, wave(1) * 0.5, wave(1)], u => [0.02 * (1 - 0.8 * u) + 0.004, 0.02], 0, { alb: () => 0.5 });   // 꼬리 끝
  };

  // ---------- 앵무조개 ----------
  // 로그 나선 껍데기(방사 줄무늬), 껍데기 입구의 두건과 큰 눈, 입구에서 퍼지는 수십 가닥 촉수, 제트 추진할 때 껍데기가 앞으로 튕김
  SH.nautilus = function (E, t) {
    const TH = 3.3 * PI, phi = -0.45 - TH, jet = Math.pow(0.5 + 0.5 * Math.sin(t * 0.8), 3), bob = 0.03 * Math.sin(t * 0.8);
    const rad = th => 0.045 * Math.exp(0.2 * th);
    const cen = u => { const th = 0.4 + (TH - 0.4) * u, r = rad(th); return [r * Math.cos(th + phi) - 0.12 + 0.03 * jet, r * Math.sin(th + phi) + bob, 0]; };
    const sh = (u, v) => {                                                                                              // u: 나선을 따라, v: 단면 둘레
      const th = 0.4 + (TH - 0.4) * u, r = rad(th), a = v * TAU, c = cen(u), cx0 = [c[0] + 0.12 - 0.03 * jet, c[1] - bob];
      const rx = Math.cos(th + phi), ry = Math.sin(th + phi), ra = 0.5 * r * Math.cos(a), za = 0.46 * r * Math.sin(a) * (0.55 + 0.45 * Math.cos(a * 0.5) * 0 + 0.45);
      return [c[0] + rx * ra, c[1] + ry * ra, za * (1 - 0.35 * Math.pow(Math.max(0, -Math.cos(a)), 2))];
    };
    E.surf(110, 20, sh, 0, {
      mat: (u, v) => { const a = v * TAU, outer = Math.cos(a) > -0.1, st = Math.sin(u * 44 + 5 * Math.cos(a) * (0.6 + u) + 3 * Math.sin(a)); return outer && st > 0.15 ? 2 : 0; },     // 갈색 불꽃 줄무늬
      alb: (u, v) => { const a = v * TAU, seam = Math.pow(Math.max(0, -Math.cos(a)), 6); return 0.95 + 0.15 * vnoise(u * 30, v * 6) - 0.75 * seam; }               // 안쪽 접합선은 어둡게
    });
    const pe = cen(1), pb = cen(0.97), dx = pe[0] - pb[0], dy = pe[1] - pb[1], dl = Math.hypot(dx, dy) || 1, d = [dx / dl, dy / dl], nn = [-d[1], d[0]];
    E.ellip(pe[0] + d[0] * 0.1, pe[1] + d[1] * 0.1, 0, 0.12, 0.1, 0.16, 10, 2, { alb: (u, v) => 0.7 + 0.2 * vnoise(u * 8, v * 8) });   // 두건
    for (const sz of [-1, 1]) {
      E.ellip(pe[0] + d[0] * 0.04 + nn[0] * 0.03, pe[1] + d[1] * 0.04 + nn[1] * 0.03, sz * 0.17, 0.05, 0.05, 0.035, 8, 2, { alb: () => 0.9 });   // 큰 눈
      E.ellip(pe[0] + d[0] * 0.06 + nn[0] * 0.03, pe[1] + d[1] * 0.06 + nn[1] * 0.03, sz * 0.2, 0.025, 0.025, 0.015, 5, 0, { alb: () => 0.03 });
    }
    const bx = pe[0] + d[0] * 0.2, by = pe[1] + d[1] * 0.2;
    for (let k = 0; k < 18; k++) {                                                                                      // 촉수
      const a = k / 18 * TAU, ring = 0.022 + 0.012 * (k % 3), w = k * 0.9;
      E.line(14, u => [bx + d[0] * 0.42 * u + nn[0] * ring * Math.cos(a) * (1 + 0.5 * u) + 0.05 * Math.sin(t * 1.6 + w + u * 5) * u * nn[0],
        by + d[1] * 0.42 * u + nn[1] * ring * Math.cos(a) * (1 + 0.5 * u) + 0.05 * Math.sin(t * 1.6 + w + u * 5) * u * nn[1],
        ring * Math.sin(a) * (1 + 0.6 * u) + 0.04 * Math.cos(t * 1.3 + w + u * 4) * u], 2);
    }
  };

  // ---------- 반딧불오징어 ----------
  // 원뿔형 외투와 뒤쪽 지느러미, 큰 눈(발광 고리), 배의 푸른 발광점 열이 차례로 번쩍임, 팔 끝마다 푸른 발광 점, 두 가닥 긴 촉수
  SH.fireflySquid = function (E, t) {
    const jc = 0.5 + 0.5 * Math.sin(t * 1.8), fk = k => 0.5 + 0.5 * Math.sin(t * 2.4 - k * 0.7);
    const X = u => 0.38 - 1.2 * u, R = u => (0.24 * Math.pow(Math.sin(PI * (0.03 + 0.97 * Math.min(u * 1.5, 0.5))), 0.8) * Math.pow(1 - u, 0.9) + 0.01) * (1 + 0.07 * jc);
    const wave = u => 0.03 * Math.sin(t * 1.4 - u * 5) * u;
    E.surf(38, 16, bodySurf(X, R, wave, 1, 1, 1), 0, { mat: (u, v) => Math.cos(v * TAU) < -0.35 ? 2 : 0,
      alb: (u, v) => 0.5 + 0.25 * vnoise(u * 14, v * 8) + (vnoise(u * 44 + 2, v * 30) > 0.78 ? 0.45 : 0) });          // 색소포 점
    E.ellip(0.46, 0, 0, 0.15, 0.14, 0.15, 10, 0, { alb: () => 0.8 });                                                  // 머리
    for (const sz of [-1, 1]) {
      E.ellip(0.46, 0.03, sz * 0.15, 0.07, 0.07, 0.045, 8, 2, { alb: () => 1.0 });                                      // 큰 눈
      E.ellip(0.47, 0.03, sz * 0.18, 0.04, 0.04, 0.02, 6, 0, { alb: () => 0.03 });
      E.ellip(0.46, 0.03, sz * 0.165, 0.085, 0.085, 0.05, 8, 1, { em: () => 0.35 + 0.35 * fk(2) });                    // 눈 둘레 발광
      E.surf(8, 6, (u, v) => { const x = X(0.62 + 0.36 * u), uu = 0.62 + 0.36 * u; return [x, sz * 0 + (v - 0.5) * 0.04, sz * (R(uu) * 0.95 + 0.28 * Math.sin(PI * Math.min(1, u * 1.1)) * v * (1 - 0.25 * u)) + wave(uu)]; }, 0, { two: true, alb: () => 0.6 });   // 뒤쪽 지느러미
    }
    for (let k = 0; k < 12; k++) {                                                                                      // 배의 발광점 열
      const u = 0.1 + k * 0.06;
      E.ellip(X(u), -R(u) * 0.97, wave(u), 0.024, 0.024, 0.024, 5, 1, { em: () => 0.5 + 1.3 * fk(k) });
    }
    for (let k = 0; k < 8; k++) {                                                                                       // 팔 8개 + 끝 발광점
      const a = k / 8 * TAU, ph = k * 0.8, e = k % 2 ? 1 : 0.75;
      const arm = u => [0.55 + 0.4 * e * u, 0.07 * Math.cos(a) * (0.5 + u) + 0.03 * Math.sin(t * 1.5 + ph + u * 4) * u, 0.07 * Math.sin(a) * (0.5 + u) + 0.03 * Math.cos(t * 1.2 + ph) * u];
      E.tube(8, 3, arm, u => { const r = 0.022 * (1 - 0.7 * u) + 0.006; return [r, r]; }, 0, { alb: () => 0.65 });
      const q = arm(1); E.ellip(q[0], q[1], q[2], 0.028, 0.028, 0.028, 5, 1, { em: () => 0.8 + 1.5 * fk(k * 2) });
    }
    for (const sz of [-1, 1]) {                                                                                         // 긴 촉수 2가닥
      E.line(24, u => [0.55 + 0.95 * u, 0.04 * u + 0.05 * Math.sin(t * 1.3 + u * 6 + sz), sz * (0.04 + 0.12 * u) + 0.05 * Math.cos(t * 1.1 + u * 5)], 0);
      E.ellip(1.52, 0.04, sz * 0.16, 0.03, 0.03, 0.03, 5, 1, { em: () => 1.0 + 1.2 * fk(7) });
    }
  };

  // ---------- 아톨라해파리 ----------
  // 짙은 붉은 납작한 갓(둘레 홈), 갓 둘레를 한 바퀴 도는 푸른 발광 고리(경보), 가장자리 돌기, 한 가닥 긴 촉수
  SH.atolla = function (E, t, fl = 1) {
    const c = SH.jellyPulse(t), gs = ph => Math.exp(-Math.pow((ph - 0.78) / 0.12, 2));
    const prof = ph => [Math.sin(ph) * (1 - 0.12 * c) * (1 - 0.06 * gs(ph)), Math.cos(ph) * 0.46 * (1 + 0.1 * c) - 0.03 * gs(ph)];
    E.surf(52, 22, (u, v) => { const th = u * TAU, [r, y] = prof(v * 1.57); return [r * Math.cos(th), y, r * Math.sin(th)]; }, 0, {
      alb: (u, v) => 0.5 + 0.35 * Math.pow(Math.abs(Math.cos(u * PI * 11)), 4) * (v > 0.55 ? 1 : 0.2) + 0.15 * vnoise(u * 12, v * 9) + 0.25 * gs(v * 1.57),
      em: (u, v) => 0.1 * fl * (v > 0.7 ? 1 : 0.4)
    });
    const [rr, ry] = prof(1.57);
    const sw = Math.pow(0.5 + 0.5 * Math.sin(t * 0.35), 0.5);                                                          // 경보 세기가 일렁임
    E.tube(70, 3, u => { const th = u * TAU; return [rr * 1.01 * Math.cos(th), ry + 0.005, rr * 1.01 * Math.sin(th)]; }, () => [0.022, 0.022], 1, {
      em: u => { const d = (((u * TAU - t * 2.8) % TAU) + TAU) % TAU, d2 = (((u * TAU - t * 2.8 + PI) % TAU) + TAU) % TAU;
        return (0.25 + (1.9 * Math.exp(-Math.pow(Math.min(d, TAU - d) / 0.45, 2)) + 1.1 * Math.exp(-Math.pow(Math.min(d2, TAU - d2) / 0.35, 2))) * (0.4 + 0.6 * sw)) * fl; }
    });
    E.tube(70, 3, u => { const th = u * TAU, [r, y] = prof(0.78 * 1.0); return [r * 1.0 * Math.cos(th), y + 0.012, r * 1.0 * Math.sin(th)]; }, () => [0.014, 0.014], 1, { em: () => 0.35 * fl });   // 둘레 홈의 옅은 빛
    for (let k = 0; k < 22; k++) {                                                                                      // 가장자리 돌기
      const th = k / 22 * TAU;
      E.surf(4, 4, (u, v) => { const w = (v - 0.5) * 0.15 * (1 - 0.5 * u), rad = rr * 1.0 + 0.04 + 0.16 * u * (1 + 0.1 * c);
        return [rad * Math.cos(th) - w * Math.sin(th), ry - 0.2 * u, rad * Math.sin(th) + w * Math.cos(th)]; }, 0, { two: true, alb: () => 0.6, em: u => 0.15 * fl });
    }
    for (let k = 0; k < 4; k++) E.tube(10, 3, u => [0.18 * Math.cos(k * 1.57 + t * 0.3) * (0.4 + u) + 0.04 * Math.sin(t * 1.4 + k) * u, ry - 0.1 - 0.7 * u, 0.18 * Math.sin(k * 1.57 + t * 0.3) * (0.4 + u)], u => { const r = 0.04 * (1 - 0.6 * u) + 0.008; return [r, r]; }, 0, { alb: () => 0.7 });   // 입 팔
    E.line(70, u => [rr * 0.9 * Math.cos(0.6) * (1 - 0.3 * u * c) + 0.2 * u * Math.sin(t * 1.0 - u * 5), ry - 0.15 - u * 2.4, rr * 0.9 * Math.sin(0.6) + 0.2 * u * Math.cos(t * 0.8 - u * 4)], 1,
      u => (0.3 * (1 - u) + 1.3 * Math.exp(-Math.pow(u - ((t * 0.4) % 1.3), 2) / 0.003) * (1 - 0.5 * u)) * fl);   // 긴 촉수에 흐르는 빛
  };

  // ---------- 심해바다거미 ----------
  // 아주 작은 몸통과 긴 주둥이, 가는 다리 8개(무릎이 높이 솟고 발끝만 바닥), 차례로 들어 올리며 성큼성큼 걸음
  SH.seaSpider = function (E, t) {
    const walk = t * 0.9;
    E.ellip(0, 0.0, 0, 0.3, 0.1, 0.15, 10, 0, { alb: () => 0.9 });                                                      // 몸통
    for (let k = 0; k < 4; k++) E.ellip(0.28 - k * 0.2, 0.0, 0, 0.13, 0.1, 0.17, 8, 0, { alb: () => 0.85 + 0.1 * (k % 2) });   // 몸 마디(다리 붙는 자리)
    E.tube(8, 4, u => [0.3 + 0.5 * u, -0.02 - 0.05 * u, 0], u => { const r = 0.055 * (1 - 0.35 * u); return [r, r]; }, 2, { alb: () => 0.9 });   // 긴 주둥이
    E.ellip(0.18, 0.09, 0, 0.05, 0.05, 0.05, 6, 2, { alb: () => 0.9 });                                                // 눈 돌기
    for (const sz of [-1, 1]) E.tube(10, 3, u => [0.32 + 0.14 * u, -0.06 - 0.14 * Math.sin(PI * u * 0.9) + 0.03 * Math.sin(t * 1.5 + sz) * u, sz * (0.07 + 0.05 * u)], () => [0.014, 0.014], 0, { alb: () => 0.7 });   // 더듬이 다리
    for (let i = 0; i < 4; i++) for (const sz of [-1, 1]) {
      const psi = (1.5 - i) * 0.38 + (sz > 0 ? 0 : 0.04), dir = [Math.sin(psi), 0, sz * Math.cos(psi)];
      const ph = walk + i * 1.5 + (sz > 0 ? 0 : PI), lift = Math.max(0, Math.sin(ph)), shift = 0.09 * Math.cos(ph);
      const b = [0.28 - i * 0.2, 0.0, sz * 0.1];
      const foot = [b[0] + dir[0] * 1.55 + shift, -0.85 + 0.28 * lift, b[2] + dir[2] * 1.6];
      const c1 = [b[0] + dir[0] * 0.55, 0.9 + 0.2 * lift, b[2] + dir[2] * 0.55], c2 = [b[0] + dir[0] * 1.45, 0.85 + 0.2 * lift, b[2] + dir[2] * 1.45];
      const pos = u => { const m = 1 - u, w0 = m * m * m, w1 = 3 * m * m * u, w2 = 3 * m * u * u, w3 = u * u * u;                  // 부드럽게 솟았다 내려오는 곡선
        return [w0 * b[0] + w1 * c1[0] + w2 * c2[0] + w3 * foot[0], w0 * b[1] + w1 * c1[1] + w2 * c2[1] + w3 * foot[1], w0 * b[2] + w1 * c1[2] + w2 * c2[2] + w3 * foot[2]]; };
      E.tube(26, 4, pos, u => { const r = 0.05 * (1 - 0.6 * u) + 0.01; return [r, r]; }, 2, { alb: u => 0.85 + 0.2 * Math.sin(u * 36) });
      const kn = pos(0.5); E.ellip(kn[0], kn[1], kn[2], 0.06, 0.06, 0.06, 6, 0, { alb: () => 1.0 });                    // 무릎 관절
    }
  };

  // ---------- 해마 ----------
  // 곧게 선 S자 몸(마디 무늬), 앞으로 숙인 머리와 긴 주둥이·왕관 돌기, 볼록한 배, 안쪽으로 말려 감기는 꼬리, 쉴 새 없이 떠는 등지느러미
  SH.seahorse = function (E, t) {
    const sm = A.smooth, curl = 0.5 * Math.sin(t * 0.8) + 0.18 * Math.sin(t * 1.9);   // 꼬리가 말렸다 풀렸다 함
    const sway = s => 0.07 * Math.sin(t * 1.2 - s * 4.2) * (0.25 + s) + 0.03 * Math.sin(t * 2.6 - s * 6) * s;   // 몸통이 S자로 출렁이며 아래로 물결이 내려감
    const body = s => { const hd = Math.max(0, 1 - s / 0.2); return [0.2 * Math.pow(Math.sin(PI * Math.min(1, s * 1.05)), 0.8) * (1 - 0.45 * s) + 0.1 * hd * hd + sway(s), 0.95 - 1.55 * s + 0.025 * Math.sin(t * 1.7 - s * 3) * s, 0.0]; };
    const b1 = body(1), R0 = 0.3, cx = b1[0] + R0, cy = b1[1];
    const tail = w => { const r = R0 * (1 - 0.82 * w), a = PI + (2.3 * PI + curl) * w; return [cx + r * Math.cos(a), cy + r * Math.sin(a), 0.03 * Math.sin(t * 0.9 + w * 4) * w]; };
    const path = u => u < 0.55 ? body(u / 0.55) : tail((u - 0.55) / 0.45);
    const rad = u => u < 0.55 ? 0.065 + 0.095 * Math.exp(-Math.pow((u / 0.55 - 0.42) / 0.26, 2)) : 0.05 * (1 - (u - 0.55) / 0.45) + 0.012;
    E.tube(60, 10, path, u => { const r = rad(u); return [r, r * 0.9]; }, 0, { alb: u => 0.55 + 0.45 * Math.pow(Math.abs(Math.sin(u * 62)), 0.8) + 0.12 * vnoise(u * 20, 3) });   // 마디 무늬
    const h = path(0);
    E.ellip(h[0] + 0.02, h[1] + 0.02, 0, 0.12, 0.11, 0.09, 10, 0, { alb: () => 0.9 });                                  // 머리
    E.tube(8, 4, u => [h[0] + 0.1 + 0.3 * u, h[1] - 0.02 - 0.13 * u, 0], u => { const r = 0.034 * (1 - 0.35 * u); return [r, r]; }, 2, { alb: () => 0.9 });   // 긴 주둥이
    for (let k = 0; k < 3; k++) E.tube(3, 3, u => [h[0] - 0.02 + k * 0.045 + 0.01 * u, h[1] + 0.1 + 0.07 * u, 0], () => [0.013, 0.013], 2);   // 왕관 돌기
    for (const sz of [-1, 1]) {
      E.ellip(h[0] + 0.07, h[1] + 0.05, sz * 0.07, 0.035, 0.035, 0.02, 6, 2, { alb: () => 1.0 });                        // 눈
      E.ellip(h[0] + 0.08, h[1] + 0.05, sz * 0.085, 0.02, 0.02, 0.012, 5, 0, { alb: () => 0.03 });
      E.surf(5, 5, (u, v) => { const q = path(0.1), fl = Math.sin(t * 16 + u * 4 + sz); return [q[0] - 0.08 - 0.12 * u, q[1] + 0.02 + 0.05 * v + 0.02 * fl, sz * (0.08 + 0.09 * u)]; }, 0, { two: true, alb: () => 0.55 });   // 가슴지느러미
    }
    E.surf(10, 8, (u, v) => { const q = path(0.2 + 0.22 * u), fl = Math.sin(t * 22 - u * 7); return [q[0] - rad(0.2 + 0.22 * u) - 0.12 * v * (1 + 0.1 * fl), q[1] + 0.03 * fl * v, 0.0]; }, 0, { two: true, alb: (u, v) => 0.4 + 0.3 * Math.abs(Math.sin(u * 30)) });   // 떠는 등지느러미
  };

  // ---------- 보름달물해파리 ----------
  // 투명한 납작 돔 갓(위에서 비치는 분홍 말발굽 모양 네 고리), 가장자리의 짧은 털 같은 촉수, 아래로 늘어진 주름진 입 팔 4개, 박동
  SH.moonJelly = function (E, t) {
    const c = SH.jellyPulse(t);
    const prof = ph => [Math.sin(ph) * (1 - 0.16 * c), Math.cos(ph) * 0.5 * (1 + 0.14 * c)];
    const top = r => Math.sqrt(Math.max(0, 1 - r * r / ((1 - 0.16 * c) * (1 - 0.16 * c)))) * 0.5 * (1 + 0.14 * c);
    E.surf(48, 22, (u, v) => { const th = u * TAU, [r, y] = prof(v * 1.72); return [r * Math.cos(th), y, r * Math.sin(th)]; }, 0, {
      alb: (u, v) => 0.34 + 0.22 * Math.pow(Math.abs(Math.cos(u * PI * 8)), 10) * (v > 0.2 ? 1 : 0.3) + 0.08 * vnoise(u * 10, v * 8)   // 방사 관
    });
    for (let k = 0; k < 4; k++) {                                                                                       // 말발굽 모양 생식샘 4개
      const a0 = k / 4 * TAU + 0.7;
      E.tube(24, 4, u => { const a = u * 5.2 + 0.55, cx = 0.38 * Math.cos(a0), cz = 0.38 * Math.sin(a0), x = cx + 0.17 * Math.cos(a + a0), z = cz + 0.17 * Math.sin(a + a0), r = Math.hypot(x, z);
        return [x, top(r) + 0.012, z]; }, () => [0.034, 0.034], 2, { alb: () => 1.0 });
    }
    const [rr, ry] = prof(1.72);
    for (let k = 0; k < 64; k++) {                                                                                      // 가장자리 털 촉수
      const th = k / 64 * TAU, w = k * 0.7;
      E.line(6, u => [rr * Math.cos(th) * (1 - 0.15 * u * c), ry - 0.2 * u + 0.02 * Math.sin(t * 2 + w) * u, rr * Math.sin(th) * (1 - 0.15 * u * c)], 0);
    }
    for (let k = 0; k < 4; k++) {                                                                                       // 입 팔
      const a = k / 4 * TAU + 0.4;
      E.surf(18, 5, (u, v) => { const ww = (v - 0.5) * 0.12 * (1 - 0.5 * u) * (1 + 0.5 * Math.sin(u * 14 + t * 2.5 + k)), rad = 0.14 * (1 - 0.3 * u) + 0.06 * Math.sin(t * 1.1 + u * 5 + k) * u;
        return [rad * Math.cos(a) * (1 + 0.5 * u) + ww * Math.sin(a), 0.0 - 1.0 * u * (1 - 0.1 * c), rad * Math.sin(a) * (1 + 0.5 * u) - ww * Math.cos(a)]; }, 2, { two: true, alb: () => 0.8 });
    }
  };

  // ---------- 복어 ----------
  // 통통한 몸(등의 얼룩, 흰 배), 작은 부리 입과 큰 눈, 파닥이는 가슴지느러미, 몸이 풍선처럼 부풀며 가시가 곤두서는 동작(약 9초 주기)
  SH.pufferfish = function (E, t) {
    const sm = A.smooth, ph = (t / 9) % 1, infl = sm(0.5, 0.6, ph) * (1 - sm(0.8, 0.94, ph)), k = 1 + 0.42 * infl;
    const wag = Math.sin(t * 2.6);
    E.ellip(0.0, 0.0, 0, 0.52 * k, 0.42 * k, 0.42 * k, 28, 0, {
      mat: (u, v, p) => p[1] < -0.08 * k ? 2 : 0,
      alb: (u, v) => 0.7 + 0.2 * vnoise(u * 10, v * 8) + (vnoise(u * 26 + 4, v * 20) > 0.7 ? 0.45 : 0) - 0.05
    });
    E.tube(8, 4, u => [-0.5 * k - 0.35 * u, 0.0 + 0.02 * wag * u, 0.1 * wag * u], u => { const r = 0.14 * (1 - 0.55 * u); return [r, r * 1.4]; }, 0, { alb: () => 0.7 });   // 꼬리자루
    E.surf(8, 8, (u, v) => { const s2 = 2 * v - 1; return [-0.85 * k - 0.1 * u * k - 0.12 * Math.abs(s2) * u, s2 * 0.24 * u, 0.1 * wag + 0.05 * s2 * Math.sin(t * 2.6)]; }, 0, { two: true, alb: (u, v) => 0.6 + 0.3 * Math.abs(Math.sin(v * 12)) });   // 부채꼴 꼬리
    E.surf(5, 5, (u, v) => [-0.35 * k - 0.1 * u + 0.0 * v, 0.28 * k + 0.12 * u * (1 - v * 0.2), 0.0 + 0.03 * Math.sin(t * 8 + u * 3) * v], 0, { two: true, alb: () => 0.65 });   // 등지느러미
    for (const sz of [-1, 1]) {
      E.surf(8, 6, (u, v) => { const fl = Math.sin(t * 7 - u * 2 + sz) * 0.5; return [0.15 * k - v * 0.18, -0.02 * k + 0.1 * (1 - u) * 0.2 * (v - 0.5), sz * (0.4 * k + 0.2 * u * Math.cos(fl)) + 0.0 * v]; }, 0, { two: true, alb: () => 0.7 });   // 파닥이는 가슴지느러미
      E.ellip(0.36 * k, 0.14 * k, sz * 0.3 * k, 0.1, 0.1, 0.05, 8, 2, { alb: () => 1.0 });                              // 큰 눈
      E.ellip(0.38 * k, 0.14 * k, sz * 0.33 * k, 0.055, 0.055, 0.03, 6, 0, { alb: () => 0.03 });
    }
    E.ellip(0.55 * k, -0.06 * k, 0, 0.07, 0.06, 0.09, 8, 2, { alb: () => 0.95 });                                       // 작은 부리 입
    E.ellip(0.59 * k, -0.07 * k, 0, 0.04, 0.025, 0.07, 6, 0, { alb: () => 0.2 });
    const sp = 0.16 * sm(0.25, 0.8, infl);
    if (sp > 0.01) for (let q = 0; q < 52; q++) {                                                                       // 곤두서는 가시
      const y = 1 - 2 * (q + 0.5) / 52, r = Math.sqrt(1 - y * y), th = q * 2.39996, nx = r * Math.cos(th), nz = r * Math.sin(th);
      if (nx > 0.55 && Math.abs(y) < 0.4) continue;
      const bx = 0.52 * k * nx, by = 0.42 * k * y, bz = 0.42 * k * nz;
      E.line(4, u => [bx + nx * sp * u, by + y * sp * u, bz + nz * sp * u], 2);
    }
  };

  // ---------- 쏠배감펭 ----------
  // 갈색·크림색 굵은 세로 줄무늬 몸, 부채처럼 크게 펼친 줄무늬 가슴지느러미(물결치듯 흔들림), 등에 솟은 긴 독가시 13개와 막, 눈 위의 깃털 돌기, 위로 향한 입
  SH.lionfish = function (E, t) {
    const sm = A.smooth, ph = t * 1.1, breathe = 0.5 + 0.5 * Math.sin(t * 0.35);                                        // 지느러미를 폈다 모았다 하는 숨쉬기
    const X = u => 0.55 - 1.3 * u, R = u => 0.2 * Math.pow(Math.sin(PI * (0.04 + 0.96 * Math.min(u * 1.5, 0.5))), 0.7) * Math.pow(1 - u, 0.8) + 0.012;
    const wave = u => 0.05 * Math.sin(t * 1.4 - u * 4) * u * u;
    const band = u => Math.sin(u * 25 + 0.5);
    E.surf(48, 20, bodySurf(X, R, wave, 1.1, 1.0, 0.6), 0, { mat: (u, v) => band(u) > 0.3 ? 2 : 0, alb: (u, v) => 0.8 + 0.2 * vnoise(u * 16, v * 8) });   // 굵은 세로 줄무늬
    E.ellip(0.5, 0.02, 0, 0.14, 0.13, 0.1, 10, 0, { alb: () => 0.9 });                                                 // 머리
    E.tube(6, 4, u => [0.62 + 0.1 * u, -0.04 + 0.04 * u, 0], u => [0.05 * (1 - 0.4 * u), 0.05], 2, { alb: () => 0.85 });  // 위로 향한 입
    for (const sz of [-1, 1]) {
      E.ellip(0.55, 0.06, sz * 0.09, 0.045, 0.045, 0.03, 8, 2, { alb: () => 1.0 });                                      // 눈
      E.ellip(0.56, 0.06, sz * 0.11, 0.028, 0.028, 0.018, 6, 0, { alb: () => 0.03 });
      E.tube(5, 3, u => [0.52 - 0.03 * u, 0.1 + 0.16 * u, sz * (0.07 + 0.03 * u) + 0.02 * Math.sin(t * 2 + sz) * u], u => { const r = 0.012 * (1 - 0.6 * u) + 0.004; return [r, r]; }, 2);   // 눈 위 깃털 돌기
      const N = 14, end = k => { const u = k / (N - 1), psi = 0.15 + 1.25 * u, L = 0.78 * (1 - 0.15 * u) * (0.85 + 0.15 * breathe), fl = 0.09 * Math.sin(ph - k * 0.55);
        return [0.34 - L * Math.sin(psi) * 0.9, -0.06 + 0.1 * (1 - u) + fl, sz * (0.1 + L * Math.cos(psi) * 0.85)]; };
      const b0 = [0.36, -0.06, sz * 0.11];
      E.surf(18, 8, (u, v) => { const kk = u * (N - 1), k0 = Math.floor(kk), k1 = Math.min(N - 1, k0 + 1), f = kk - k0, a = end(k0), c = end(k1);
        const e = [a[0] + (c[0] - a[0]) * f, a[1] + (c[1] - a[1]) * f, a[2] + (c[2] - a[2]) * f];
        return [b0[0] + (e[0] - b0[0]) * v, b0[1] + (e[1] - b0[1]) * v, b0[2] + (e[2] - b0[2]) * v]; }, 0, { two: true, mat: (u, v) => Math.sin(u * (N - 1) * PI) > 0 ? 2 : 0, alb: (u, v) => 0.65 + 0.35 * v });   // 가슴지느러미 막(줄무늬)
      for (let k = 0; k < N; k++) { const e = end(k); E.tube(7, 3, u => [b0[0] + (e[0] - b0[0]) * u, b0[1] + (e[1] - b0[1]) * u, b0[2] + (e[2] - b0[2]) * u], () => [0.01, 0.01], k % 2 ? 2 : 0, { alb: () => 0.95 }); }   // 가시 살
      E.tube(6, 3, u => [0.18 - 0.05 * u, -R(0.35) - 0.28 * u, sz * 0.08], u => { const r = 0.012 * (1 - 0.5 * u) + 0.004; return [r, r]; }, 0, { alb: () => 0.9 });   // 배지느러미 가시
    }
    const DN = 13, dend = k => { const s = k / (DN - 1), x = 0.35 - 0.78 * s, uu = (0.55 - x) / 1.3; return [[x, R(uu) * 0.95, wave(uu)], [x - 0.16 - 0.08 * s, R(uu) * 0.95 + 0.62 * (1 - 0.35 * Math.abs(s - 0.35)) * (0.85 + 0.15 * breathe), wave(uu) + 0.03 * Math.sin(t * 0.9 + k * 0.5)]]; };
    E.surf(16, 6, (u, v) => { const kk = u * (DN - 1), k0 = Math.floor(kk), k1 = Math.min(DN - 1, k0 + 1), f = kk - k0, a = dend(k0), c = dend(k1);
      const p0 = [a[0][0] + (c[0][0] - a[0][0]) * f, a[0][1] + (c[0][1] - a[0][1]) * f, a[0][2] + (c[0][2] - a[0][2]) * f], p1 = [a[1][0] + (c[1][0] - a[1][0]) * f, a[1][1] + (c[1][1] - a[1][1]) * f, a[1][2] + (c[1][2] - a[1][2]) * f];
      return [p0[0] + (p1[0] - p0[0]) * v * 0.9, p0[1] + (p1[1] - p0[1]) * v * 0.9, p0[2] + (p1[2] - p0[2]) * v * 0.9]; }, 0, { two: true, mat: (u, v) => Math.sin(u * (DN - 1) * PI) > 0 ? 2 : 0, alb: (u, v) => 0.7 + 0.3 * v });   // 등지느러미 막(줄무늬)
    for (let k = 0; k < DN; k++) { const e = dend(k); E.tube(8, 3, u => [e[0][0] + (e[1][0] - e[0][0]) * u, e[0][1] + (e[1][1] - e[0][1]) * u, e[0][2] + (e[1][2] - e[0][2]) * u], u => { const r = 0.011 * (1 - 0.6 * u) + 0.004; return [r, r]; }, k % 2 ? 2 : 0, { alb: () => 0.95 }); }
    E.surf(6, 6, (u, v) => { const x = -0.2 - 0.35 * u, uu = (0.55 - x) / 1.3; return [x - 0.1 * v, -R(uu) * 0.95 - 0.2 * v * (1 - 0.3 * u), wave(uu)]; }, 0, { two: true, alb: (u, v) => 0.35 + 0.4 * Math.abs(Math.sin(u * 10)) });   // 뒷지느러미
    const w1 = wave(1);
    E.surf(10, 10, (u, v) => { const s2 = 2 * v - 1; return [-0.7 - 0.2 * u - 0.05 * Math.abs(s2) * u, s2 * 0.2 * Math.pow(u, 0.7), w1 + 0.04 * s2 * Math.sin(t * 1.6)]; }, 0, { two: true, alb: (u, v) => 0.5 + 0.35 * Math.abs(Math.sin(v * 14)) });   // 둥근 꼬리
  };

  // ---------- 갑오징어 ----------
  // 넓적한 외투, 몸 둘레를 따라 물결치는 지느러미 치마, 몸 위를 지나가는 어두운 무늬 물결(색 변화), W자 눈동자의 큰 눈, 팔 8개와 가끔 쭉 뻗는 긴 촉수 2개
  SH.cuttlefish = function (E, t) {
    const sm = A.smooth, jc = 0.5 + 0.5 * Math.sin(t * 0.9), shoot = sm(0.55, 0.62, (t / 7) % 1) * (1 - sm(0.8, 0.92, (t / 7) % 1));   // 촉수 뻗기(7초 주기)
    const X = u => 0.45 - 1.4 * u, R = u => (0.25 * Math.pow(Math.sin(PI * (0.04 + 0.96 * Math.min(u * 1.3, 0.55))), 0.6) * Math.pow(1 - u, 0.5) + 0.015) * (1 + 0.04 * jc);
    const wave = u => 0.02 * Math.sin(t * 1.2 - u * 4) * u;
    const wavepat = (u, v) => Math.sin(u * 14 - t * 2.4 + Math.sin(v * TAU) * 1.5);
    E.surf(44, 18, bodySurf(X, R, wave, 0.6, 0.5, 1.45), 0, {
      mat: (u, v) => wavepat(u, v) > 0.55 ? 2 : 0,
      alb: (u, v) => 0.5 + 0.35 * sm(-0.4, 0.5, wavepat(u, v)) + 0.2 * vnoise(u * 24 + 3, v * 12) * (wavepat(u, v) > 0 ? 1 : 0.4)        // 지나가는 어두운 무늬 물결
    });
    for (const sz of [-1, 1]) {
      E.surf(36, 6, (u, v) => { const uu = 0.08 + 0.84 * u, rip = 0.06 * Math.sin(t * 4 - u * 16 + (sz > 0 ? 0 : 0.5)) * v;                                // 물결치는 지느러미 치마
        return [X(uu), rip - 0.02 * v, sz * (R(uu) * 1.45 * 0.97 + 0.15 * v * Math.pow(Math.sin(PI * u), 0.6))]; }, 0, { two: true, alb: (u, v) => 0.4 + 0.35 * Math.pow(Math.abs(Math.sin(u * 40 - t * 3)), 3) });
      E.ellip(0.42, 0.04, sz * 0.17, 0.08, 0.09, 0.06, 10, 2, { alb: () => 1.0 });                                      // 큰 눈
      E.tube(8, 3, u => [0.47 + 0.01 * u, 0.04 + 0.05 * Math.sin(PI * u) - 0.04 * (u - 0.5), sz * 0.215], () => [0.004, 0.04], 0, { alb: () => 0.03 });   // W자 눈동자(가로 홈)
    }
    E.ellip(0.46, 0.0, 0, 0.12, 0.09, 0.15, 10, 0, { alb: () => 0.85 });                                                // 머리
    for (let k = 0; k < 8; k++) {                                                                                       // 팔 8개
      const a = (k - 3.5) / 3.5, ph0 = k * 0.8;
      const arm = u => [0.55 + 0.55 * u, -0.02 + 0.03 * Math.sin(t * 1.4 + ph0 + u * 4) * u - 0.04 * u, a * 0.14 * (0.5 + u) + 0.04 * Math.cos(t * 1.1 + ph0) * u];
      E.tube(10, 3, arm, u => { const r = 0.032 * (1 - 0.7 * u) + 0.006; return [r, r]; }, 2, { alb: u => 0.8 + 0.2 * Math.sin(u * 36) });   // 빨판 마디
    }
    for (const sz of [-1, 1]) {                                                                                         // 긴 촉수 2개
      const L = 0.6 + 0.9 * shoot;
      E.tube(14, 3, u => [0.55 + L * u, -0.01 + 0.03 * Math.sin(t * 1.6 + u * 5), sz * (0.05 + 0.07 * u)], u => { const r = 0.011 * (1 - 0.4 * u) + 0.005; return [r, r]; }, 2);
      E.ellip(0.55 + L, -0.01, sz * 0.12, 0.05, 0.03, 0.03, 6, 2, { alb: () => 1.0 });                                   // 촉수 끝 곤봉
    }
    E.tube(4, 3, u => [0.36 - 0.04 * u, -0.06 - 0.03 * u, 0.0], u => [0.03 * (1 - 0.4 * u), 0.03], 0, { alb: () => 0.6 });   // 깔때기
  };

  // ---------- 범고래 ----------
  // 검은 몸 + 흰 배·눈 뒤 흰 반점·등 뒤 회색 안장, 높이 솟은 등지느러미, 둥근 가슴지느러미, 위아래로 치는 넓은 꼬리
  SH.orca = function (E, t) {
    const wy = u => 0.32 * Math.sin(t * 1.8 - u * 4.5) * Math.pow(u, 1.5);               // 몸이 위아래로 휘는 정도
    const X = u => 2.9 - 5.9 * u;
    const R = u => 0.76 * Math.sqrt(Math.sin(PI * (0.04 + 0.96 * Math.min(u * 1.9, 0.5)))) * Math.pow(1 - u, 0.85) + 0.05;
    const body = (u, v) => { const th = v * TAU, r = R(u), c = Math.cos(th); return [X(u), r * c * (c > 0 ? 1 : 0.92) + wy(u), r * 0.9 * Math.sin(th)]; };
    E.surf(64, 28, body, 0, {
      mat: (u, v, p) => { const c = Math.cos(v * TAU); return (c < -0.3 && u > 0.04 && u < 0.88) || (c > 0.45 && u > 0.43 && u < 0.58) ? 2 : 0; },    // 흰 배, 등 뒤 안장
      alb: (u, v) => { const c = Math.cos(v * TAU); return (c > 0.45 && u > 0.43 && u < 0.58) ? 0.5 : 0.95 + 0.08 * vnoise(u * 20, v * 10); }
    });
    for (const sz of [-1, 1]) {
      E.ellip(2.0, 0.2, sz * 0.55, 0.3, 0.11, 0.06, 10, 2, { alb: () => 1.25 });                              // 눈 뒤 흰 반점
      E.ellip(2.3, 0.06, sz * 0.5, 0.045, 0.045, 0.03, 6, 0, { alb: () => 0.03 });                             // 눈
    }
    E.surf(14, 12, (u, v) => {                                                                                // 높은 칼날 등지느러미
      const bx = 0.95 - 1.15 * u, yb = R((2.9 - bx) / 5.9) * 0.97 + wy((2.9 - bx) / 5.9);
      const tx = 0.05, ty = yb + 1.45;
      return [bx + v * (tx - bx) - 0.03 * v * v, yb + v * (ty - yb) - 0.05 * Math.sin(PI * u) * v, 0.025 * Math.sin(PI * u)];
    }, 0, { two: true, alb: () => 0.95 });
    for (const sz of [-1, 1]) E.surf(10, 10, (u, v) => [1.35 - 0.95 * u - 0.15 * v, -0.55 - 0.62 * u * (0.35 + v) + 0.04 * Math.sin(t * 1.6), sz * (0.62 + 0.9 * u * (0.7 + 0.3 * v))], 0, { two: true, alb: () => 0.9 });   // 둥근 노 모양 가슴지느러미
    E.surf(14, 14, (u, v) => {                                                                                // 넓은 꼬리지느러미
      const s2 = 2 * v - 1, x0 = X(0.97);
      return [x0 - 0.3 * u - 0.38 * Math.abs(s2) * u, wy(1) + 0.04 * s2 * Math.sin(t * 1.8), s2 * 1.2 * Math.pow(u, 0.85)];
    }, 0, { two: true, alb: (u, v) => 0.95 });
  };

  // ---------- 독사고기 ----------
  // 가는 몸, 입 밖으로 삐져나온 긴 이빨, 등에서 길게 뻗은 가시(끝에 발광), 옆구리를 따라 줄지은 푸른 발광점. 5초마다 입을 크게 벌림.
  SH.viperfish = function (E, t) {
    const sm = A.smooth, ph = (t / 5) % 1, gape = sm(0.08, 0.2, ph) * (1 - sm(0.35, 0.55, ph));
    const wave = u => 0.13 * Math.sin(t * 2.4 - u * 5) * Math.pow(u, 1.2);
    const X = u => 0.78 - 2.95 * u;
    const R = u => 0.21 * Math.sqrt(Math.sin(PI * (0.1 + 0.9 * Math.min(u * 2.5, 0.5)))) * Math.pow(1 - u, 0.9) + 0.016;
    E.surf(52, 20, bodySurf(X, R, wave, 0.95, 0.9, 0.8), 0, {
      mat: (u, v) => Math.cos(v * TAU) < -0.35 ? 2 : 0,
      alb: (u, v) => 0.7 + 0.25 * Math.abs(Math.sin(u * 110) * Math.sin(v * 34)) + 0.1 * vnoise(u * 20, v * 8)         // 육각 비늘 느낌
    });
    const th = 0.62 * gape, H0 = [0.12, -0.06], L = 0.66;                                                          // 아래턱 경첩·길이
    const lo = u => [H0[0] + L * u * Math.cos(th), H0[1] - L * u * Math.sin(th)];
    E.tube(14, 4, u => [0.12 + 0.68 * u, -0.01 + 0.03 * u, 0], u => [0.04 * (1 - 0.5 * u) + 0.01, 0.07 * (1 - 0.5 * u) + 0.01], 0, { alb: () => 0.9 });   // 위턱
    E.tube(14, 4, u => { const p = lo(u); return [p[0], p[1], 0]; }, u => [0.035 * (1 - 0.4 * u) + 0.01, 0.07 * (1 - 0.4 * u) + 0.01], 0, { alb: () => 0.9 });   // 아래턱
    for (let k = 0; k < 7; k++) {                                                                                    // 위턱 이빨 (아래로)
      const u = 0.25 + k * 0.1, x = 0.12 + 0.68 * u;
      E.tube(5, 3, w => [x + 0.02 * w, 0.0 - 0.15 * w * (1 + 0.3 * (k % 2)), (k % 2 ? 0.05 : -0.05)], w => { const r = 0.01 * (1 - w) + 0.002; return [r, r]; }, 2);
    }
    for (let k = 0; k < 6; k++) {                                                                                    // 아래턱 송곳니: 길어서 입을 닫아도 머리 위로 삐져나옴
      const u = 0.3 + k * 0.12, p = lo(u), len = 0.2 + 0.18 * (k === 1 || k === 4 ? 1 : 0.3);
      E.tube(5, 3, w => [p[0] + 0.03 * w, p[1] + len * w, (k % 2 ? 0.045 : -0.045)], w => { const r = 0.012 * (1 - w) + 0.002; return [r, r]; }, 2);
    }
    for (const sz of [-1, 1]) {
      E.ellip(0.38, 0.07, sz * 0.14, 0.075, 0.075, 0.04, 8, 0, { alb: () => 1.3 });                                  // 큰 눈
      E.ellip(0.39, 0.07, sz * 0.16, 0.04, 0.04, 0.03, 6, 0, { alb: () => 0.03 });
    }
    const rayc = u => [0.3 - 0.6 * u - 0.5 * u * u, 0.18 + 0.62 * Math.sin(PI * 0.5 * u) + 0.06 * Math.sin(t * 2 + u * 5), 0.04 * Math.sin(t * 1.4 + u * 3)];   // 등지느러미 첫 가시
    E.tube(18, 3, rayc, u => { const r = 0.012 * (1 - 0.6 * u) + 0.004; return [r, r]; }, 0);
    const e = rayc(1);
    E.ellip(e[0], e[1], e[2], 0.05, 0.05, 0.05, 8, 1, { em: () => 1.2 * (0.75 + 0.25 * Math.sin(t * 3)) });
    E.surf(8, 6, (u, v) => { const x = -0.85 - 0.3 * u, uu = (0.78 - x) / 2.95; return [x, R(uu) + 0.17 * v * Math.sin(PI * (0.15 + 0.7 * u)), wave(uu)]; }, 0, { two: true, alb: () => 0.55 });   // 작은 등지느러미
    for (let k = 0; k < 16; k++) {                                                                                   // 배·옆구리 발광점 열
      const u = 0.12 + k * 0.048, x = X(u), r = R(u);
      E.ellip(x, -r * 0.85, wave(u) + r * 0.45, 0.022, 0.022, 0.022, 5, 1, { em: () => 1.1 * (0.6 + 0.4 * Math.sin(t * 2.2 + k * 0.7)) });
      E.ellip(x, -r * 0.85, wave(u) - r * 0.45, 0.022, 0.022, 0.022, 5, 1, { em: () => 1.1 * (0.6 + 0.4 * Math.sin(t * 2.2 + k * 0.7 + 1)) });
    }
    const w1 = wave(1);
    E.surf(8, 8, (u, v) => { const s2 = 2 * v - 1; return [-2.17 - 0.28 * u - 0.12 * Math.abs(s2) * u, s2 * 0.26 * u, w1]; }, 0, { two: true, alb: () => 0.6 });   // 꼬리지느러미
  };

  // ---------- 그린란드상어 ----------
  // 굵고 둥근 원통형 몸, 둥근 주둥이, 작은 눈, 작고 둥근 지느러미, 두툼한 꼬리. 아주 느리게 헤엄침
  SH.greenlandShark = function (E, t) {
    const sm = A.smooth;
    const wave = u => 0.18 * Math.sin(t * 0.8 - u * 3.2) * u * u + 0.02 * Math.sin(t * 0.4 - u * 1.5);                  // 아주 느린 꼬리질
    const X = u => 1.75 - 3.7 * u;
    const R = u => 0.5 * Math.sqrt(Math.sin(PI * (0.06 + 0.94 * Math.min(u * 1.9, 0.5)))) * Math.pow(1 - u, 0.75) + 0.07;   // 굵은 원통형 몸통, 뭉툭한 주둥이
    // 몸통: 등은 어둡고(회갈색) 배는 옅음. 거친 피부 + 흉터 줄 + 군데군데 옅은 얼룩, 몸 옆 가는 용골(꼬리 쪽)
    E.surf(64, 28, (u, v) => {
      const th = v * TAU, c = Math.cos(th), s = Math.sin(th), r = R(u) * (1 + 0.025 * Math.pow(Math.abs(Math.sin(th * 2)), 6) * sm(0.6, 0.9, u));
      return [X(u), r * c * (c > 0 ? 0.96 : 0.86), r * 0.98 * s + wave(u)];
    }, 0, {
      mat: (u, v) => Math.cos(v * TAU) < -0.35 ? 2 : 0,
      alb: (u, v) => {
        const scar = Math.pow(Math.abs(Math.sin(u * 55 + v * 7 + 3 * vnoise(u * 6, v * 4))), 14) * 0.3;               // 상처 줄
        const patch = vnoise(u * 7 + 11, v * 5) > 0.66 ? 0.16 : 0;                                                    // 옅은 얼룩
        return 0.72 + 0.2 * vnoise(u * 18, v * 10) + patch - scar - (vnoise(u * 60 + 3, v * 34) > 0.86 ? 0.25 : 0);
      }
    });
    for (let k = 0; k < 5; k++) {                                                                                       // 짧은 아가미 틈 다섯 개
      const u = 0.2 + k * 0.024;
      for (const sz of [-1, 1]) E.tube(7, 3, w => [X(u) - 0.01 * k, -0.17 + 0.25 * w, sz * (R(u) * 0.95) + wave(u)], () => [0.008, 0.008], 0, { alb: () => 0.12 });
    }
    for (const sz of [-1, 1]) {
      E.ellip(1.12, 0.12, sz * 0.33, 0.055, 0.055, 0.03, 8, 0, { alb: () => 0.08 });                                  // 작은 눈
      E.ellip(1.13, 0.095, sz * 0.355, 0.026, 0.026, 0.018, 6, 2, { alb: () => 1.35 });                               // 눈에 붙은 기생충(흰 점)
      E.tube(5, 3, u => [1.08 - 0.12 * u, 0.2, sz * (R(0.1) * 0.7)], () => [0.012, 0.012], 0, { alb: () => 0.1 });    // 분수공
      E.ellip(1.55, 0.05, sz * 0.14, 0.02, 0.012, 0.015, 5, 0, { alb: () => 0.1 });                                   // 콧구멍
    }
    E.tube(16, 3, u => [1.4 - 0.7 * u, -0.22 - 0.05 * Math.sin(PI * u), 0], () => [0.014, 0.2 * (0.5 + 0.5 * Math.sin(PI * (0.1 + 0.9 * 0)))], 0, { alb: () => 0.1 });   // 입 선
    for (let k = 0; k < 7; k++) {                                                                                       // 아래턱의 작은 이빨
      const x = 1.2 - k * 0.075, z = (k - 3) * 0.045;
      E.tube(3, 3, u => [x, -0.235 - 0.04 * Math.sin(PI * (1.2 - x) * 1.2) + 0.03 * u, z], u => { const r = 0.012 * (1 - u) + 0.004; return [r, r]; }, 2, { alb: () => 1.2 });
    }
    // 지느러미: 등지느러미 둘은 작고 둥근 삼각형(비슷한 크기, 뒤쪽), 가슴지느러미는 둥근 노, 배지느러미는 작음, 뒷지느러미 없음
    const fin = (x0, len, sy, h) => E.surf(8, 8, (u, v) => {
      const x = x0 - len * u, uu = (1.75 - x) / 3.7;
      return [x - 0.1 * v * (1 - 0.4 * u), sy * (R(uu) * 0.94 + h * v * Math.pow(Math.sin(PI * (0.12 + 0.76 * u)), 0.8)), wave(uu)];
    }, 0, { two: true, alb: () => 0.8 });
    fin(-0.35, 0.42, 1, 0.16); fin(-1.0, 0.36, 1, 0.14);
    for (const sz of [-1, 1]) {
      const fl = 0.04 * Math.sin(t * 0.9 + sz);
      E.surf(10, 8, (u, v) => [0.78 - 0.4 * u - 0.15 * v * (1 - 0.3 * u), -0.28 - 0.18 * u + fl * u, sz * (R(0.3) * 0.8 + 0.4 * u * (1 - 0.15 * u))], 0, { two: true, alb: (u, v) => 0.75 + 0.1 * vnoise(u * 8, v * 6) });
      E.surf(6, 6, (u, v) => [-0.55 - 0.2 * u - 0.1 * v, -0.3 - 0.06 * u, sz * (R(0.55) * 0.8 + 0.16 * u)], 0, { two: true, alb: () => 0.75 });
    }
    const w1 = wave(1), tb = Math.sin(t * 0.8 - 3.2);
    E.surf(16, 14, (u, v) => {                                                                                           // 비대칭 꼬리지느러미: 위 갈래가 더 길고 아래 갈래는 짧음
      const s2 = 2 * v - 1, L = s2 > 0 ? 0.62 : 0.28;
      return [X(1) + 0.05 - 0.5 * u - 0.24 * Math.abs(s2) * u, s2 * L * Math.pow(u, 0.9) + 0.02, w1 + 0.07 * s2 * tb * u];
    }, 0, { two: true, alb: (u, v) => 0.72 + 0.1 * vnoise(u * 8, v * 8) });
  };

  // ---------- 부채지느러미아귀 ----------
  // 둥근 어두운 몸, 위아래로 부채살처럼 길게 뻗은 지느러미 줄기들, 머리 앞의 유인돌기(끝이 은은히 빛남)
  SH.fanfinAngler = function (E, t) {
    const sw = a => 0.1 * Math.sin(t * 1.3 + a * 2);
    E.ellip(0.0, 0.0, 0.0, 0.56, 0.46, 0.4, 22, 0, { alb: (u, v) => 0.8 + 0.2 * vnoise(u * 14, v * 10) });                 // 몸통
    E.ellip(0.46, -0.02, 0, 0.22, 0.28, 0.3, 12, 0, { alb: () => 0.9 });                                                  // 머리
    const lipU = f => [0.55 + 0.1 * Math.cos(f), 0.04, 0.3 * Math.sin(f)], lipL = f => [0.6 + 0.1 * Math.cos(f), -0.22, 0.3 * Math.sin(f)];
    E.tube(14, 4, u => lipU((u - 0.5) * 2.4), () => [0.018, 0.018], 0);
    E.tube(14, 4, u => lipL((u - 0.5) * 2.4), () => [0.022, 0.022], 0);
    for (let k = 0; k < 9; k++) {                                                                                          // 이빨
      const f = (k / 8 - 0.5) * 2.2, a = lipU(f), b = lipL(f);
      E.tube(4, 3, u => [a[0] + 0.01 * u, a[1] - 0.12 * u, a[2]], u => { const r = 0.008 * (1 - u) + 0.002; return [r, r]; }, 2);
      E.tube(4, 3, u => [b[0] - 0.01 * u, b[1] + 0.13 * u, b[2]], u => { const r = 0.008 * (1 - u) + 0.002; return [r, r]; }, 2);
    }
    for (const sz of [-1, 1]) E.ellip(0.58, 0.14, sz * 0.2, 0.045, 0.045, 0.025, 6, 0, { alb: () => 0.05 });             // 작은 눈
    const il = u => [0.55 + 0.7 * u, 0.32 + 0.45 * Math.sin(PI * 0.55 * u) + 0.05 * Math.sin(t * 1.5 + u * 4), 0.04 * Math.sin(t + u * 3)];   // 유인돌기
    E.tube(18, 3, il, u => { const r = 0.012 * (1 - 0.5 * u) + 0.004; return [r, r]; }, 0);
    const lp = il(1), pulse = 0.75 + 0.25 * Math.sin(t * 2.1);
    E.ellip(lp[0], lp[1], lp[2], 0.06, 0.06, 0.06, 8, 1, { em: () => 1.3 * pulse });                                       // 유인돌기 끝 불빛
    for (const sy of [1, -1]) {                                                                                           // 부채살 지느러미 줄기
      const N = 13;
      for (let k = 0; k < N; k++) {
        const a = (k / (N - 1) - 0.5) * 1.5, base = [-0.05 - 0.42 * (k / (N - 1)), sy * 0.44 * Math.cos(a * 0.5), 0];
        const L = 0.8 + 0.25 * Math.cos(a * 1.6), ph = k * 0.5 + (sy > 0 ? 0 : 2);
        const rc = u => [base[0] - L * u * Math.sin(a) * 0.9 - 0.25 * u * u, base[1] + sy * L * u * Math.cos(a) * 0.9 + 0.04 * Math.sin(t * 1.6 + ph + u * 4) * u, 0.07 * Math.sin(t * 1.4 + ph) * u];
        E.tube(12, 3, rc, u => { const r = 0.011 * (1 - 0.55 * u) + 0.004; return [r, r]; }, 2);
        const e = rc(1);
        E.ellip(e[0], e[1], e[2], 0.02, 0.02, 0.02, 4, 1, { em: () => 0.5 * (0.6 + 0.4 * Math.sin(t * 2 + k)) });          // 줄기 끝 점
      }
      E.surf(10, 8, (u, v) => { const a = (u - 0.5) * 1.5; return [-0.05 - 0.42 * u - 0.9 * v * Math.sin(a) * 0.9, sy * (0.44 * Math.cos(a * 0.5) + v * 0.85 * Math.cos(a) * 0.9), 0]; }, 2, { two: true, alb: () => 0.12 });   // 줄기 사이 얇은 막
    }
    for (const sz of [-1, 1]) E.surf(6, 6, (u, v) => [0.2 - 0.2 * u, -0.2 - 0.18 * u * (0.5 + v) + 0.04 * Math.sin(t * 2), sz * (0.3 + 0.25 * u)], 0, { two: true, alb: () => 0.6 });   // 가슴지느러미
  };

  // ---------- 고블린샤크 ----------
  // 길고 납작한 주둥이, 먹이가 다가오면 앞으로 튀어나오는 턱, 길게 뻗은 위쪽 꼬리 지느러미
  SH.goblinShark = function (E, t) {
    const wave = u => 0.1 * Math.sin(t * 1.6 - u * 4) * u * u;
    const X = u => 0.6 - 2.6 * u;
    const R = u => 0.36 * Math.sqrt(Math.sin(PI * (0.05 + 0.95 * Math.min(u * 2.4, 0.5)))) * Math.pow(1 - u, 0.9) + 0.04;
    const ph8 = (t / 8) % 1, feed = A.smooth(0.55, 0.6, ph8) * (1 - A.smooth(0.7, 0.85, ph8));                     // 사냥 동작: 8초마다 턱이 순식간에 앞·아래로 튀어나왔다가 천천히 들어감
    E.surf(48, 20, bodySurf(X, R, wave, 1.0, 0.85, 0.85), 0, { mat: (u, v) => Math.cos(v * TAU) < -0.2 ? 2 : 0, alb: (u, v) => 0.95 + 0.14 * vnoise(u * 14, v * 8) });
    E.ellip(0.32, 0.03, 0, 0.42, 0.3, 0.27, 14, 0, { alb: () => 1.05 });                                              // 부풀어 오른 머리
    // 납작한 칼날 주둥이: 끝이 살짝 위로 휘고, 가운데 능선이 밝게 보임
    E.tube(18, 6, u => [0.55 + 1.15 * u, 0.15 + 0.13 * u * u, 0], u => [0.07 * (1 - 0.55 * u) + 0.012, 0.26 * (1 - 0.7 * u) + 0.02], 0, { alb: u => 1.3 + 0.2 * Math.cos(u * 25) });
    for (const sz of [-1, 1]) {                                                                                       // 눈: 밝은 테두리 + 검은 동공
      E.ellip(0.58, 0.14, sz * 0.25, 0.07, 0.07, 0.04, 8, 0, { alb: () => 1.3 });
      E.ellip(0.6, 0.14, sz * 0.28, 0.035, 0.035, 0.03, 6, 0, { alb: () => 0.03 });
    }
    const jx = 0.4 + 0.6 * feed, jy = -0.2 - 0.22 * feed;
    E.ellip(jx, jy, 0, 0.34, 0.1, 0.2, 10, 2, { alb: () => 1.0 });                                                  // 아래턱
    for (const sz of [-1, 1]) E.tube(10, 4, u => [0.0 + (jx - 0.1) * u, -0.16 + (jy + 0.02 + 0.16) * u, sz * (0.14 + 0.02 * u)], () => [0.03, 0.03], 0, { alb: () => 0.9 });   // 턱을 미는 뼈대(튀어나올 때 드러남)
    for (let k = 0; k < 13; k++) {                                                                                    // 가늘고 뾰족한 이빨 (먹을 때 길어짐)
      const xz = jx - 0.26 + k * 0.045, zz = (k % 2 ? 1 : -1) * 0.025 * (1 + (k >> 1) * 0.5), hh = 0.1 + 0.1 * feed;
      E.tube(4, 3, u => [xz + 0.03 * u, jy + 0.07 + hh * u, zz], u => { const r = 0.011 * (1 - u) + 0.002; return [r, r]; }, 2);
    }
    const fin = (x0, len, sy, h) => E.surf(8, 8, (u, v) => {
      const x = x0 - len * u, uu = (0.6 - x) / 2.6;
      return [x - 0.06 * v, sy * (R(uu) * 0.92 + h * v * Math.sin(PI * (0.15 + 0.7 * u))), wave(uu)];
    }, 0, { two: true, alb: () => 0.95 });
    fin(0.1, 0.55, 1, 0.34); fin(-0.9, 0.3, 1, 0.18); fin(-1.05, 0.3, -1, 0.15);                                    // 등지느러미 둘, 뒷지느러미
    const w1 = wave(1);
    E.tube(14, 4, u => [-1.95 - 0.95 * u, 0.02 + 0.32 * u * (1 - 0.15 * u), w1], u => [0.09 * (1 - 0.6 * u) + 0.012, 0.018], 0, { alb: () => 0.8 });   // 긴 위꼬리
    E.tube(8, 4, u => [-2.0 - 0.34 * u, -0.03 - 0.14 * u, w1], u => [0.06 * (1 - 0.6 * u) + 0.01, 0.016], 0, { alb: () => 0.8 });
    for (const sz of [-1, 1]) E.surf(8, 8, (u, v) => [0.22 - 0.4 * u - 0.1 * v, -0.14 - 0.2 * u, sz * (0.16 + 0.34 * u)], 0, { two: true, alb: () => 0.9 });   // 둥근 가슴지느러미
  };

  // ---------- 세발치고기 ----------
  // 길게 뻗은 배지느러미 가시 둘과 꼬리 가시가 삼발이처럼 바닥을 짚고 서 있음. 가슴지느러미를 펼쳐 먹이를 기다림
  SH.tripodFish = function (E, t) {
    const sway = 0.03 * Math.sin(t * 0.8), R = u => 0.13 * Math.sqrt(Math.sin(PI * (0.08 + 0.92 * Math.min(u * 2.2, 0.5)))) * Math.pow(1 - u, 0.8) + 0.01;
    E.tube(24, 7, u => [0.55 - 1.3 * u, 0.02 * Math.sin(u * 3), sway * u], u => [R(u), R(u) * 0.8], 0, { alb: u => 0.7 + 0.2 * Math.sin(u * 30) });
    E.surf(6, 6, (u, v) => [-0.72 - 0.26 * u, (v - 0.5) * 0.3 * (0.3 + u), sway], 0, { two: true, alb: () => 0.6 });   // 꼬리
    for (const sz of [-1, 1]) {
      E.tube(18, 3, u => [0.18 + 0.28 * u, -0.08 - 0.92 * u, sz * (0.04 + 0.3 * u)], u => { const r = 0.013 * (1 - 0.6 * u) + 0.004; return [r, r]; }, 2);   // 배지느러미 가시
      for (let k = 0; k < 6; k++) {                                                                                  // 가슴지느러미 가시
        const a = 0.15 + k * 0.2, sw = 0.05 * Math.sin(t * 1.3 + k);
        E.tube(10, 3, u => [0.32 + 0.72 * u * Math.cos(a), 0.05 + 0.72 * u * Math.sin(a) + sw * u, sz * (0.12 + 0.28 * u)], u => { const r = 0.008 * (1 - 0.5 * u) + 0.003; return [r, r]; }, 2);
      }
      E.ellip(0.5, 0.05, sz * 0.09, 0.025, 0.025, 0.018, 6, 0, { alb: () => 0.1 });
    }
    E.tube(18, 3, u => [-0.62 - 0.4 * u, -0.04 - 0.92 * u, sway], u => { const r = 0.013 * (1 - 0.6 * u) + 0.004; return [r, r]; }, 2);   // 꼬리 가시
  };

  // ---------- 거대심해등각류 ----------
  // 마디가 겹친 아치형 등갑, 큰 겹눈, 긴 더듬이, 줄지어 걷는 다리, 톱니 꼬리판
  SH.isopod = function (E, t) {
    E.ellip(0, 0.02, 0, 0.58, 0.19, 0.3, 30, 0, { alb: (u, v, p) => 0.5 + 0.45 * Math.pow(Math.abs(Math.sin((p[0] + 0.6) * PI * 6)), 0.6) });
    E.surf(8, 8, (u, v) => [-0.56 - 0.22 * u, 0.0 + 0.04 * Math.sin(PI * v), (v - 0.5) * 0.52 * (1 - 0.75 * u)], 0, { two: true, alb: (u, v) => 0.5 + 0.4 * Math.pow(Math.abs(Math.cos(v * 9)), 3) });   // 꼬리판
    for (const sz of [-1, 1]) {
      E.ellip(0.5, 0.08, sz * 0.17, 0.07, 0.07, 0.06, 8, 0, { alb: () => 0.1 });                                     // 겹눈
      E.line(26, u => [0.56 + 0.8 * u, 0.1 + 0.18 * u + 0.05 * Math.sin(t * 1.5 + u * 5), sz * (0.1 + 0.3 * u) + 0.05 * Math.cos(t * 1.2 + u * 4)], 0);   // 더듬이
      for (let k = 0; k < 7; k++) {
        const x = 0.4 - k * 0.17, ph = t * 2 + k * 0.9 + (sz > 0 ? 0 : PI), lift = 0.06 * Math.max(0, Math.sin(ph));
        const hip = [x, -0.1, sz * 0.22], knee = [x + 0.06 * Math.cos(ph), -0.2, sz * 0.4], foot = [x - 0.07 * Math.sin(ph), -0.5 + lift, sz * 0.48];
        E.tube(8, 3, u => u < 0.5 ? [hip[0] + (knee[0] - hip[0]) * u * 2, hip[1] + (knee[1] - hip[1]) * u * 2, hip[2] + (knee[2] - hip[2]) * u * 2]
          : [knee[0] + (foot[0] - knee[0]) * (u - 0.5) * 2, knee[1] + (foot[1] - knee[1]) * (u - 0.5) * 2, knee[2] + (foot[2] - knee[2]) * (u - 0.5) * 2], u => { const r = 0.028 * (1 - 0.6 * u) + 0.006; return [r, r]; }, 2);
      }
    }
  };

  // ---------- 심해해삼 ----------
  // 물컹한 분홍 자주색 몸, 입 주변 촉수, 배 아래 관족, 등 뒤로 길게 솟은 꼬리 돌기
  SH.seaCucumber = function (E, t) {
    E.surf(30, 18, (u, v) => {
      const th = u * TAU, ph = v * PI, lump = 1 + 0.07 * Math.sin(5 * th + 3 * ph);
      return [0.55 * Math.cos(th) * Math.sin(ph) * lump, 0.3 * Math.cos(ph) * lump, 0.36 * Math.sin(th) * Math.sin(ph) * lump];
    }, 0, { alb: (u, v) => 0.62 + 0.3 * vnoise(u * 12, v * 9) });
    for (let k = 0; k < 14; k++) { const a = k * 2.4, r = 0.08 + 0.22 * ((k * 0.37) % 1); E.ellip(0.3 * Math.cos(a) * r * 2.2, 0.27 - 0.1 * r, 0.2 * Math.sin(a) * r * 2.5, 0.045, 0.06, 0.045, 6, 2); }   // 등 돌기
    for (let k = 0; k < 8; k++) { const th = k / 8 * TAU; E.tube(6, 3, u => [0.52 + 0.28 * u, -0.04 + 0.13 * Math.cos(th) * u + 0.03 * Math.sin(t * 2 + k) * u, 0.13 * Math.sin(th) * u], u => { const r = 0.03 * (1 - 0.6 * u) + 0.008; return [r, r]; }, 2); }   // 입 촉수
    for (let k = 0; k < 14; k++) for (const sz of [-1, 1]) { const x = -0.42 + (k >> 1) * 0.14 + (sz > 0 ? 0.0 : 0.05); E.tube(4, 3, u => [x + 0.04 * Math.sin(t * 2.2 + k * 1.3) * u, -0.27 - 0.17 * u, sz * (0.14 + 0.04 * (k % 3))], u => { const r = 0.02 * (1 - 0.5 * u) + 0.006; return [r, r]; }, 0); }   // 관족
    E.tube(40, 6, u => [-0.48 - 1.2 * u, 0.15 + 0.85 * u * (1 - 0.25 * u) + 0.05 * Math.sin(t * 1.2 + u * 4) * u, 0.12 * Math.sin(t * 0.9 + u * 3) * u], u => [0.13 * (1 - 0.7 * u) + 0.025, 0.06 * (1 - 0.7 * u) + 0.015], 2, { alb: u => 0.6 + 0.3 * Math.sin(u * 40) });   // 꼬리 돌기
  };

  // ---------- 심해민태 ----------
  // 굵은 머리와 둥근 주둥이, 턱 수염, 높은 첫 등지느러미, 채찍처럼 가늘어지는 꼬리
  SH.grenadier = function (E, t) {
    const wave = u => 0.18 * Math.sin(t * 2.0 - u * 5) * u * u;
    const X = u => 0.7 - 3.0 * u;
    const R = u => 0.36 * Math.sqrt(Math.sin(PI * (0.12 + 0.88 * Math.min(u * 2.6, 0.5)))) * Math.pow(1 - u, 1.1) + 0.014;
    E.surf(56, 24, bodySurf(X, R, wave, 0.97, 0.88, 0.78), 0, { mat: (u, v) => Math.cos(v * TAU) < -0.3 ? 2 : 0, alb: (u, v) => 0.95 + 0.2 * vnoise(u * 40, v * 10) + 0.15 * Math.sin(u * 160) * Math.sin(v * 24) });   // 비늘 줄무늬
    E.ellip(0.5, 0.02, 0, 0.3, 0.26, 0.24, 14, 0, { alb: () => 1.0 });                                               // 굵은 머리
    E.ellip(0.82, -0.04, 0, 0.14, 0.11, 0.13, 10, 0, { alb: () => 1.1 });                                            // 둥근 주둥이
    E.surf(10, 8, (u, v) => { const x = 0.3 - 0.5 * u, uu = (0.7 - x) / 3.0; return [x - 0.1 * v * u, R(uu) * 0.95 + v * 0.5 * Math.pow(1 - u, 1.1), wave(uu)]; }, 0, { two: true, alb: (u, v) => 0.4 + 0.4 * Math.pow(Math.abs(Math.cos(u * 8)), 3) });   // 높은 첫 등지느러미
    for (const sy of [1, -1]) E.surf(60, 3, (u, v) => { const uu = 0.22 + 0.78 * u; return [X(uu), sy * (R(uu) * (sy > 0 ? 0.92 : 0.82) + v * 0.07 * (1 - uu)), wave(uu)]; }, 2, { two: true, alb: (u, v) => 0.5 + 0.4 * Math.pow(Math.abs(Math.sin(u * 150)), 2) });
    E.tube(8, 3, u => [0.55 - 0.12 * u, -0.2 - 0.14 * u + 0.02 * Math.sin(t * 2 + u * 4), 0], () => [0.01, 0.01], 0);   // 턱 수염
    for (const sz of [-1, 1]) { E.ellip(0.55, 0.12, sz * 0.2, 0.1, 0.1, 0.05, 10, 0, { alb: () => 1.3 }); E.ellip(0.56, 0.12, sz * 0.23, 0.055, 0.055, 0.03, 8, 0, { alb: () => 0.03 }); }   // 큰 눈
    E.tube(10, 3, u => [0.78 - 0.34 * u, -0.17 - 0.03 * Math.sin(PI * u), 0], () => [0.012, 0.14], 0, { alb: () => 0.2 });   // 아래쪽 입
    for (const sz of [-1, 1]) E.surf(6, 6, (u, v) => [0.28 - 0.3 * u, -0.14 - 0.1 * u * (0.5 + v) + 0.02 * Math.sin(t * 2), sz * (0.24 + 0.26 * u)], 0, { two: true, alb: () => 0.8 });
  };

  // ---------- 초심해단각류 ----------
  // 굽은 등, 마디마다 줄지은 다리, 앞으로 뻗은 긴 더듬이, 반투명한 흰빛 몸
  SH.amphipod = function (E, t) {
    const c = u => { const a = (u - 0.5) * 2.1; return [0.85 * Math.sin(a) * 1.0, 0.55 * Math.cos(a) - 0.4, 0.02 * Math.sin(t * 1.5 + u * 4)]; };
    E.tube(40, 8, c, u => { const r = 0.2 * Math.pow(Math.sin(PI * (0.08 + 0.84 * u)), 0.5) + 0.03; return [r, r * 0.85]; }, 0, { alb: u => 0.5 + 0.45 * Math.pow(Math.abs(Math.sin(u * PI * 9)), 0.5) });
    for (let k = 0; k < 10; k++) {
      const u = 0.18 + k * 0.07, p = c(u), ph = t * 2.2 + k * 0.8, a = (u - 0.5) * 2.1;
      for (const sz of [-1, 1]) {
        const knee = [p[0] + 0.12 * Math.sin(a) + 0.04 * Math.cos(ph), p[1] - 0.2, p[2] + sz * 0.2], foot = [knee[0] - 0.08 * Math.sin(ph + sz), knee[1] - 0.18 + 0.04 * Math.max(0, Math.sin(ph)), knee[2] + sz * 0.1];
        E.tube(8, 3, w => w < 0.5 ? [p[0] + (knee[0] - p[0]) * w * 2, p[1] + (knee[1] - p[1]) * w * 2, p[2] + (knee[2] - p[2]) * w * 2]
          : [knee[0] + (foot[0] - knee[0]) * (w - 0.5) * 2, knee[1] + (foot[1] - knee[1]) * (w - 0.5) * 2, knee[2] + (foot[2] - knee[2]) * (w - 0.5) * 2], w => { const r = 0.024 * (1 - 0.6 * w) + 0.006; return [r, r]; }, 2);
      }
    }
    const h = c(1);
    for (const sz of [-1, 1]) {
      E.ellip(h[0] + 0.08, h[1] + 0.06, sz * 0.12, 0.05, 0.05, 0.04, 8, 0, { alb: () => 0.15 });
      E.line(26, u => [h[0] + 0.1 + 0.8 * u, h[1] + 0.02 + 0.1 * u + 0.04 * Math.sin(t * 1.4 + u * 5), sz * (0.1 + 0.28 * u) + 0.04 * Math.cos(t * 1.1 + u * 4)], 0);
    }
    const q = c(0);
    for (const sz of [-1, 0, 1]) E.surf(5, 5, (u, v) => [q[0] - 0.05 - 0.26 * u, q[1] - 0.04 - 0.08 * u + 0.02 * v, q[2] + sz * 0.08 * (1 + u) + 0.04 * Math.sin(t * 2 + sz) * u], 2, { two: true, alb: () => 0.6 });   // 꼬리 부속지
  };


  // ---------- 고래상어 ----------
  // 가장 큰 물고기. 납작하고 넓은 머리 끝에 가로로 넓은 입, 푸른 회색 등에 흰 점·줄무늬, 몸 옆을 따라 세 줄 융기선, 큰 아가미 틈, 큰 등지느러미, 위쪽이 긴 초승달 꼬리를 천천히 좌우로 흔듦.
  SH.whaleShark = function (E, t) {
    const sm = A.smooth, hash = A.hash;
    const wave = u => 0.2 * Math.sin(t * 1.0 - u * 4.4) * Math.pow(u, 1.6) + 0.03 * Math.sin(t * 0.5 - u * 2);
    const X = u => 1.7 - 3.6 * u;
    const R = u => 0.52 * Math.sqrt(Math.sin(PI * (0.03 + 0.97 * Math.min(u * 1.8, 0.5)))) * Math.pow(1 - u, 0.9) + 0.03;
    const head = u => 1 - sm(0.0, 0.22, u);                                                        // 머리 쪽일수록 1
    const gape = 0.5 + 0.5 * Math.sin(t * 0.6);                                                      // 입을 천천히 벌렸다 닫음
    E.surf(60, 26, (u, v) => {
      const th = v * TAU, c = Math.cos(th), s = Math.sin(th), r = R(u) * (1 + 0.05 * Math.pow(Math.abs(Math.sin(th * 3)), 8) * (1 - head(u)));
      const sq = 1 - 0.38 * head(u);                                                                  // 머리는 납작
      return [X(u), r * c * (c > 0 ? 0.95 : 0.8) * sq, r * s * (1.05 + 0.4 * head(u)) + wave(u)];
    }, 0, {
      mat: (u, v) => Math.cos(v * TAU) < -0.2 ? 2 : 0,
      alb: (u, v) => {
        if (Math.cos(v * TAU) < -0.2) return 0.95 + 0.1 * vnoise(u * 20, v * 10);                      // 흰 배
        const cu = u * 64, cv = v * 28, fu = cu - Math.floor(cu), fv = cv - Math.floor(cv);
        const spot = Math.hypot(fu - 0.5, (fv - 0.5) * 1.15) < 0.2 + 0.08 * hash(Math.floor(cu), Math.floor(cv)) && hash(Math.floor(cu) + 5, Math.floor(cv)) < 0.82;
        const bars = Math.pow(Math.abs(Math.sin(u * 46 + 1)), 8) * 0.28;                              // 옅은 세로 줄무늬
        return 0.78 + 0.12 * vnoise(u * 14, v * 8) + bars + (spot ? 0.6 : 0);
      }
    });
    for (let k = 0; k < 5; k++) {                                                                     // 큰 아가미 틈 다섯 개
      const u = 0.2 + k * 0.028;
      for (const sz of [-1, 1]) E.tube(9, 3, w => [X(u) - 0.02 * k, -0.24 + 0.46 * w, sz * (R(u) * 1.0) + wave(u)], () => [0.01, 0.01], 0, { alb: () => 0.15 });
    }
    // 끝에 달린 넓은 입
    const mo = 0.05 + 0.05 * gape;
    E.tube(18, 4, w => [1.69, -0.05 - 0.01 * gape, (w - 0.5) * 0.76 + wave(0)], w => [mo * (0.6 + 0.4 * Math.sin(PI * w)) + 0.012, 0.02], 0, { alb: () => 0.1 });
    E.tube(10, 3, w => [1.66, -0.1 - 0.03 * gape, (w - 0.5) * 0.6 + wave(0)], () => [0.012, 0.012], 2, { alb: () => 0.8 });
    for (const sz of [-1, 1]) {
      E.ellip(1.45, 0.03, sz * 0.4, 0.035, 0.035, 0.02, 8, 0, { alb: () => 0.05 });                  // 작은 눈
      E.ellip(1.72, 0.03, sz * 0.16, 0.012, 0.012, 0.012, 4, 0, { alb: () => 0.1 });                  // 콧구멍
    }
    // 등/배 지느러미: 앞 가장자리가 뒤로 누운 삼각형(끝이 뒤로 휨), 뒤 가장자리는 오목
    const fin = (x0, len, sy, h, sw) => E.surf(10, 10, (u, v) => {
      const xl = x0 - sw * v, xe = x0 - len, xt = xe + (xl - xe) * Math.pow(v, 1.3), x = xl + (xt - xl) * u, uu = (1.7 - x) / 3.6;
      return [x, sy * (R(uu) * 0.94 + h * v), wave(uu)];
    }, 0, { two: true, alb: (u, v) => 0.62 + 0.1 * vnoise(u * 10, v * 6) });
    fin(0.5, 0.55, 1, 0.24, 0.3);                                                                     // 첫째 등지느러미
    fin(-0.8, 0.22, 1, 0.1, 0.1);                                                                     // 둘째 등지느러미(훨씬 작음)
    fin(-0.95, 0.2, -1, 0.09, 0.08);                                                                  // 뒷지느러미
    for (const sz of [-1, 1]) {
      const fl = 0.05 * Math.sin(t * 0.9 + sz * 1.3);
      E.surf(14, 8, (u, v) => {                                                                       // 가슴지느러미: 길고 뒤로 휜 낫 모양(끝으로 갈수록 좁아짐)
        const xl = 0.66 - 0.5 * Math.pow(u, 1.4), c = 0.38 * (1 - u) + 0.08;
        return [xl - c * v, -0.2 - 0.2 * u + fl * u, sz * (R(0.3) * 0.85 + 0.52 * u)];
      }, 0, { two: true, alb: (u, v) => 0.7 + 0.08 * vnoise(u * 8, v * 5) });
      E.surf(6, 6, (u, v) => [-0.42 - 0.2 * u - 0.1 * v, -0.26 - 0.1 * u, sz * (R(0.55) * 0.8 + 0.18 * u * (0.5 + v))], 0, { two: true, alb: () => 0.75 });   // 배지느러미
    }
    const w1 = wave(1), tailBeat = Math.sin(t * 1.0 - 4.4);
    E.surf(16, 16, (u, v) => {                                                                        // 초승달 꼬리: 위 갈래가 더 긺
      const s2 = 2 * v - 1, len = s2 > 0 ? 0.68 : 0.4;
      return [-1.9 - 0.22 * u - 0.3 * Math.abs(s2) * u, s2 * len * Math.pow(u, 0.85), w1 + 0.05 * s2 * tailBeat];
    }, 0, { two: true, alb: (u, v) => 0.62 + 0.1 * Math.abs(Math.sin(v * 14)) });
  };


  // ---------- 파이로솜 ----------
  // 한쪽이 막힌 속 빈 통 모양의 군체. 반투명한 분홍빛 몸에 개체마다 작은 발광점이 격자로 박혀 있고, 푸른 빛 물결이 몸을 따라 번져 나감. 열린 쪽 입구 둘레와 안쪽도 은은히 빛남.
  SH.pyrosome = function (E, t, fl = 1) {
    const L = 3.0, X = u => 1.5 - L * u;
    const wave = u => (0.3 * Math.sin(t * 0.6 - u * 3.6) + 0.13 * Math.sin(t * 1.1 - u * 7.5)) * (0.12 + 0.88 * u);          // 좌우로 흐물흐물 휘는 몸
    const wy = u => (0.16 * Math.sin(t * 0.5 - u * 3 + 1) + 0.06 * Math.sin(t * 0.9 - u * 6)) * (0.12 + 0.88 * u);              // 위아래로도 출렁임
    const R = u => 0.23 * Math.sqrt(Math.sin(PI / 2 * Math.min(1, u * 7))) * (1 + 0.1 * u) * (1 + 0.1 * Math.sin(u * 11 - t * 1.4) * Math.min(1, u * 3));   // 몸이 물결치듯 오므라졌다 펴짐   // 길이의 약 15% 굵기
    const hash = A.hash, front = ((t * 0.22) % 1.5) - 0.2;                                          // 빛 물결의 위치(몸을 따라 이동)
    E.surf(50, 22, (u, v) => { const th = v * TAU, r = R(u); return [X(u), r * Math.cos(th) + wy(u), r * Math.sin(th) + wave(u)]; }, 0, {
      two: true,
      alb: (u, v) => 0.5 + 0.18 * vnoise(u * 30, v * 12) + 0.14 * Math.pow(Math.abs(Math.sin(u * 105)), 8)
    });
    E.surf(50, 24, (u, v) => { const th = v * TAU, r = R(u) * 1.025; return [X(u), r * Math.cos(th) + wy(u), r * Math.sin(th) + wave(u)]; }, 1, {
      em: (u, v) => {                                                                              // 개체마다 하나씩 있는 발광점 격자
        const cu = u * 38, cv = v * 17, fu = cu - Math.floor(cu), fv = cv - Math.floor(cv);
        if (Math.hypot(fu - 0.5, fv - 0.5) > 0.27 || u < 0.03) return 0;
        const pulse = Math.exp(-Math.pow((u - front) / 0.14, 2));
        return fl * (0.3 + 1.7 * pulse + 0.15 * Math.sin(t * 1.4 + hash(Math.floor(cu), Math.floor(cv)) * 6.3));
      }
    });
    const w1 = wave(1), r1 = R(1) * 1.03;
    E.tube(40, 3, u => { const th = u * TAU; return [X(1), r1 * Math.cos(th) + wy(1), r1 * Math.sin(th) + w1]; }, () => [0.02, 0.02], 1, { em: u => fl * (0.55 + 0.3 * Math.sin(t * 1.6 + u * 18)) });   // 입구 둘레
    E.surf(34, 14, (u, v) => { const th = v * TAU, r = R(u) * 0.8; return [X(u), r * Math.cos(th) + wy(u), r * Math.sin(th) + wave(u)]; }, 1, {   // 안쪽 구멍의 옅은 빛
      em: (u, v) => 0.14 * fl * (0.6 + 0.4 * Math.exp(-Math.pow((u - front - 0.1) / 0.2, 2)) * 3)
    });
  };

  // ---------- 랜턴상어 ----------
  // 작고 굵은 원통형 상어. 배와 옆구리에 녹청색 발광기가 점선으로 빛나고, 큰 눈이 초록빛, 등지느러미 가시 끝도 빛남.
  SH.lanternShark = function (E, t, fl = 1) {
    const wave = u => 0.1 * Math.sin(t * 1.5 - u * 4.5) * u * u;
    const X = u => 0.95 - 1.9 * u;
    const R = u => 0.2 * Math.sqrt(Math.sin(PI * (0.07 + 0.93 * Math.min(u * 1.7, 0.5)))) * Math.pow(1 - u, 0.8) + 0.03;
    const sh = 0.6 + 0.4 * Math.sin(t * 1.1);
    E.surf(50, 22, bodySurf(X, R, wave, 0.95, 0.85, 0.95), 0, {
      mat: (u, v) => Math.cos(v * TAU) < -0.4 ? 2 : 0,
      alb: (u, v) => 0.5 + 0.18 * vnoise(u * 16, v * 9)
    });
    E.surf(46, 18, (u, v) => { const th = v * TAU, r = R(u) * 1.02; const c = Math.cos(th); return [X(u), r * c * (c > 0 ? 0.95 : 0.85), r * 0.95 * Math.sin(th) + wave(u)]; }, 1, {
      em: (u, v) => {
        const c = Math.cos(v * TAU), s = Math.abs(Math.sin(v * TAU));
        if (u < 0.1) return 0;
        const belly = c < -0.45 ? (Math.sin(u * 90 + v * 40) > 0.55 ? 1 : 0.15) : 0;                      // 배: 촘촘한 발광점
        const flank = s > 0.82 && c < 0.15 ? (Math.sin(u * 46) > 0.15 ? 1 : 0.1) : 0;                      // 옆구리: 점선
        return fl * (belly * (0.6 + 0.5 * sh) + flank * 0.9 * (0.5 + 0.5 * Math.sin(t * 1.6 + u * 9)));
      }
    });
    for (const sz of [-1, 1]) {
      E.ellip(0.62, 0.05, sz * 0.15, 0.06, 0.06, 0.04, 8, 1, { em: () => 0.9 * fl * sh });             // 큰 눈(초록빛)
      E.ellip(0.65, 0.05, sz * 0.18, 0.03, 0.03, 0.02, 5, 0, { alb: () => 0.05 });
    }
    E.tube(8, 3, u => [0.82 - 0.35 * u, -0.1 - 0.02 * Math.sin(PI * u), 0], () => [0.01, 0.08], 0, { alb: () => 0.1 });   // 입
    const fin = (x0, len, h, glow) => {
      E.surf(8, 8, (u, v) => { const x = x0 - len * u, uu = (0.95 - x) / 1.9; return [x - 0.04 * v, R(uu) * 0.9 + h * v * Math.sin(PI * (0.15 + 0.7 * u)), wave(uu)]; }, 0, { two: true, alb: () => 0.55 });
      const uu = (0.95 - (x0 - len * 0.3)) / 1.9;
      E.ellip(x0 - len * 0.3 - 0.03, R(uu) * 0.9 + h * 0.95, wave(uu), 0.018, 0.026, 0.018, 4, 1, { em: () => 1.3 * fl * glow });   // 가시 끝 빛
    };
    fin(0.05, 0.28, 0.16, sh); fin(-0.5, 0.26, 0.14, 1 - 0.5 * sh);
    for (const sz of [-1, 1]) {
      E.surf(7, 6, (u, v) => [0.4 - 0.22 * u - 0.07 * v, -0.14 - 0.1 * u, sz * (R(0.3) * 0.85 + 0.22 * u)], 0, { two: true, alb: () => 0.55 });
      E.surf(5, 5, (u, v) => [-0.25 - 0.12 * u - 0.06 * v, -0.15 - 0.03 * u, sz * (R(0.6) * 0.8 + 0.1 * u)], 0, { two: true, alb: () => 0.55 });
    }
    const w1 = wave(1), tb = Math.sin(t * 1.5 - 4.5);
    E.surf(12, 12, (u, v) => { const s2 = 2 * v - 1, Lc = s2 > 0 ? 0.3 : 0.14; return [X(1) + 0.03 - 0.25 * u - 0.12 * Math.abs(s2) * u, s2 * Lc * Math.pow(u, 0.9), w1 + 0.04 * s2 * tb * u]; }, 0, { two: true, alb: () => 0.55 });
  };

  // ---------- 보석오징어 ----------
  // 붉은 외투 곳곳에 보석 같은 발광점. 두 눈의 크기가 달라서 왼쪽 눈이 훨씬 큼(위쪽 빛을 봄). 짧은 팔 여덟 개와 그 사이의 막, 뒤쪽 마름모 지느러미.
  SH.jewelSquid = function (E, t, fl = 1) {
    const hash = A.hash, wob = 0.03 * Math.sin(t * 1.6), pulse = k => 0.55 + 0.45 * Math.sin(t * 1.5 + k * 1.7);
    const X = u => 0.15 - 1.05 * u;
    const R = u => 0.34 * Math.sqrt(Math.sin(PI * (0.06 + 0.94 * Math.min(u * 1.4, 0.5)))) * Math.pow(1 - u, 0.55) + 0.03;
    const mant = (u, th) => { const r = R(u); return [X(u), r * Math.cos(th), r * Math.sin(th)]; };
    E.surf(40, 20, (u, v) => mant(u, v * TAU), 0, { alb: (u, v) => 0.7 + 0.2 * vnoise(u * 12, v * 8) });
    for (let k = 0; k < 44; k++) {                                                                      // 외투의 발광점
      const u = 0.1 + 0.85 * hash(k, 3), th = hash(k, 7) * TAU, p = mant(u, th), q = R(u) * 0.02;
      E.ellip(p[0], p[1] * 1.04, p[2] * 1.04, 0.028, 0.028, 0.028, 4, 1, { em: () => 1.2 * fl * pulse(k) });
    }
    E.ellip(0.3, 0.0, 0, 0.2, 0.2, 0.22, 12, 0, { alb: () => 0.8 });                                  // 머리
    E.ellip(0.27, 0.12, -0.2, 0.19, 0.19, 0.12, 12, 0, { alb: () => 1.25 });                          // 큰 왼쪽 눈
    E.ellip(0.29, 0.13, -0.26, 0.1, 0.1, 0.06, 8, 0, { alb: () => 0.05 });
    E.ellip(0.32, -0.03, 0.2, 0.09, 0.09, 0.06, 10, 0, { alb: () => 1.25 });                          // 작은 오른쪽 눈
    E.ellip(0.33, -0.03, 0.24, 0.05, 0.05, 0.035, 6, 0, { alb: () => 0.05 });
    E.ellip(0.1, 0.05, -0.28, 0.035, 0.035, 0.035, 5, 1, { em: () => 1.1 * fl * pulse(9) });           // 눈 둘레 발광점
    for (let k = 0; k < 8; k++) {                                                                       // 짧은 팔 여덟 개
      const a = k / 8 * TAU + 0.2, sp = 0.06 + 0.18 * (k % 2 ? 1 : 0.8);
      E.tube(10, 3, u => [0.46 + 0.62 * u, (0.07 + sp * u) * Math.cos(a) + 0.02 * Math.sin(t * 1.4 + k) * u, (0.07 + sp * u) * Math.sin(a) + wob * u], u => { const r = 0.045 * (1 - 0.75 * u) + 0.01; return [r, r]; }, 0, { alb: () => 0.85 });
      E.ellip(0.46 + 0.62, (0.07 + sp) * Math.cos(a), (0.07 + sp) * Math.sin(a), 0.022, 0.022, 0.022, 4, 1, { em: () => 0.9 * fl * pulse(k + 20) });   // 팔 끝 빛
    }
    E.surf(24, 8, (u, v) => { const th = u * TAU, r = 0.07 + 0.14 * v * (1 - 0.3 * v); return [0.46 + 0.4 * v, r * Math.cos(th), r * Math.sin(th)]; }, 0, { two: true, alb: () => 0.55 });   // 팔 사이의 막
    for (const sz of [-1, 1]) E.surf(8, 8, (u, v) => [X(0.82) - 0.22 * u * (1 - 0.3 * v), 0.04 * Math.sin(PI * u) * 0 + (v - 0.5) * 0.04, sz * (R(0.8) * 0.9 + 0.3 * v * Math.sin(PI * (0.1 + 0.8 * u)))], 0, { two: true, alb: () => 0.7 });   // 마름모 지느러미
  };

})(typeof window !== 'undefined' ? window : globalThis);
