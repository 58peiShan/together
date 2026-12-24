# 《第十四夜》圖片生成清單

這份清單給負責生圖的人或模型使用，涵蓋秀英線、金琳線與柱現線全部 14 天需要的 72 張圖：人物 20 張、場景 48 張、封面與圖示 4 張。其他兩位主角的劇情寫完後，可能會再補少量場景。

人物外型以 `characters.md` 為準；兩份文件不一致時，照 `characters.md`。

小屋的空間配置以 `floor-plan.png` 為準，生場景時請一起附上當參考圖。

## 使用方式

1. 每次生圖都把「共用風格」貼在最前面，再接上該張圖的描述。
   - 人物 = 人物共用風格 ＋ 角色描述 ＋ 姿態描述
   - 場景 = 場景共用風格 ＋ 場景描述
2. 先做「建議順序」的第一批，風格確定後再做其餘的。
3. 檔名照清單取，放進 `art/characters/`、`art/scenes/`、`art/cover/`。壓縮、裁切和放進遊戲由程式端處理。

### 建議順序

| 批次 | 內容 | 目的 |
|---|---|---|
| 1 | `suyoung-normal`、`lin-normal`、`living` | 確認人物和場景放在一起協調 |
| 2 | 其餘三人的 `normal` | 五人並排，確認只看輪廓就分得出來 |
| 3 | 每人的 `happy`、`shy`、`hurt` | 用該角色的 `normal` 當參考圖，保持同一個人 |
| 4 | 其餘主要場景（34 張） | 每個空間先有一張 |
| 5 | 時段變化（13 張） | 用同一空間的主要場景當參考圖，鏡頭和家具不變 |
| 6 | 封面與圖示 | 用五人的 `normal` 當參考圖 |

## 一、人物（20 張）

### 規格

- 直式 1024×1536，PNG，透明背景。模型不支援透明時，用純白背景，不要有影子或地面。
- 全身入鏡，從頭到鞋都不能裁到。頭頂上方留約 12%（康琪的包包頭和琳舉高的手需要空間），腳底離下緣約 4%。
- 五個人都畫成一樣高，身高差由程式調整。
- 姿勢要收窄：含手臂的寬度不超過身高的 45%，因為手機上要四個人並排。
- 同一角色的四張圖，大小、腳的位置、服裝和配色都要一致。
- 不畫眼睛、眉毛、鼻子和嘴巴。柱現的粗眉毛只由文字描寫，不要畫出來。

### 人物共用風格

```text
Full-body character sprite for a visual novel, elegant stylized silhouette in a flat cut-paper illustration style. Monochromatic: the whole figure uses only the dark-to-mid tones of one hue, with clean flat shapes separating hair, skin and clothing. The face is completely blank: no eyes, no eyebrows, no nose, no mouth. Emotion is shown only through head angle, shoulders and hands. Crisp readable outline, slim adult proportions, a thin soft rim light in the accent color along one side so the figure stays visible on both light and dark backgrounds. Only the signature item uses the bright accent color. Standing, full body from head to shoes, centered, narrow pose, eye-level camera. Transparent background, no ground, no cast shadow, no text, no logo, no extra objects or people.
```

### 角色與姿態

每位角色先貼角色描述，再接其中一句姿態描述。

#### 朴秀英 `suyoung`：綠色，代表物是狗牽繩

辣妹風的俐落打扮，個性卻慢熱溫柔。

```text
Korean woman, adult, 30 years old. Sleek straight bob ending just below the ears. Confident Y2K street fashion: short fitted top, high-waisted mini skirt with a belt, chunky platform knee-high boots. Signature item: a coiled rope dog leash. Palette: hair #0C2416, clothes #245C39 and #1A452A, skin #4A8C63, accent #A4E3B9.
```

| 檔名 | 姿態 | 英文描述 |
|---|---|---|
| `suyoung-normal` | 單手把捲起的牽繩搭在肩上，頭微偏 | `One hand rests the coiled leash over her shoulder, the other hand on her hip, head slightly tilted.` |
| `suyoung-happy` | 手背遮嘴笑 | `Laughing with the back of one hand raised in front of her mouth, the coiled leash hanging from the other hand, shoulders lifted.` |
| `suyoung-shy` | 低頭把牽繩繞在手指上 | `Head lowered, winding the leash around her fingers in front of her waist, knees slightly together.` |
| `suyoung-hurt` | 雙手握緊牽繩，肩膀內縮 | `Both hands gripping the leash tightly against her chest, shoulders drawn inward, head down.` |

#### 裴柱現 `hyun`：粉色，代表物是花剪

最年長，安靜挺拔，平常兩手自然垂在兩側。

```text
Korean woman, adult, 35 years old. Long straight hair falling to the waist. Long belted trench coat reaching the calves, high-heeled shoes. Calm, upright, composed. Signature item: small florist pruning shears tucked in the coat pocket, handles visible. Palette: hair #2A1220, clothes #5E2A44 and #4A1F35, skin #96506F, accent #F6B7CD.
```

| 檔名 | 姿態 | 英文描述 |
|---|---|---|
| `hyun-normal` | 背脊筆直，兩手自然垂在兩側 | `Standing perfectly straight, both arms hanging naturally at her sides.` |
| `hyun-happy` | 肩膀放鬆，頭微低 | `Shoulders relaxed, head slightly lowered as if hiding a laugh, arms loose at her sides.` |
| `hyun-shy` | 別過臉，手碰後頸 | `Face turned away to the side, one hand touching the back of her neck, the other arm at her side.` |
| `hyun-hurt` | 雙臂交叉，背更直 | `Arms crossed firmly, back even straighter, chin slightly raised, closed off.` |

#### 金琳 `lin`：紫色，代表物是劇本

年紀最小、動作最大的演員，平常單手插腰。

```text
Korean woman, adult, 27 years old. High ponytail with a small hair tie, long swinging tail. Calf-length dress with puffed sleeves and a fitted waist, high-heeled strappy sandals. Bright and theatrical. Signature item: a rolled-up script booklet. Palette: hair #1F1236, clothes #533A86 and #402B6A, skin #8064B4, accent #D6C1FB.
```

| 檔名 | 姿態 | 英文描述 |
|---|---|---|
| `lin-normal` | 單手插腰，另一手拿劇本 | `One hand on her hip, the rolled script held in the other hand, chin up, cheerful stance.` |
| `lin-happy` | 雙手高舉 | `Both arms thrown straight up in joy, close to her head, one hand holding the script, ponytail swinging.` |
| `lin-shy` | 突然站直，抓著馬尾 | `Suddenly standing stiffly upright, one hand clutching her ponytail near her cheek, the script lowered in the other hand.` |
| `lin-hurt` | 背對畫面，手握捲起的劇本 | `Seen from behind, back to the viewer, ponytail hanging down, one hand squeezing the rolled script at her side.` |

#### 孫完 `wan`：藍色，代表物是耳罩式耳機

五人中最高，肩線打開，聲音好聽的電台 DJ。

```text
Korean woman, adult, 32 years old, tall. Fluffy voluminous shoulder-length wavy hair. Fitted long-sleeve top, wide-leg trousers, ankle boots. Relaxed professional confidence. Signature item: large over-ear headphones. Palette: hair #0D1C33, clothes #234A7C and #1A3860, skin #4A77AE, accent #A5CBF8.
```

| 檔名 | 姿態 | 英文描述 |
|---|---|---|
| `wan-normal` | 側身站，單手扶著頸上的耳機 | `Body turned slightly to the side, open shoulders, headphones resting around her neck with one hand on them, the other arm relaxed.` |
| `wan-happy` | 仰頭大笑 | `Head thrown back in a big laugh, both hands on her stomach, headphones around her neck.` |
| `wan-shy` | 把耳機戴上 | `Putting the headphones on over her ears with both hands, as if hiding, head tilted slightly down.` |
| `wan-hurt` | 姿勢如常，但頭偏開 | `Standing almost as usual with arms at her sides, headphones around her neck, but her head turned clearly away.` |

#### 康琪 `kangki`：黃色，代表物是帆布鞋

溫柔的流行舞舞者，照顧所有人。

```text
Korean woman, adult, 32 years old. Single high top-knot bun with a few loose strands framing the face. Oversized loose T-shirt, wide dance trousers, canvas sneakers. Light on her feet, gentle. Signature item: the canvas sneakers. Palette: hair #2C1F08, clothes #6B4D17 and #523A0F, skin #A37A34, accent #F8D98F.
```

| 檔名 | 姿態 | 英文描述 |
|---|---|---|
| `kangki-normal` | 重心落在單腳，雙手交疊在身前 | `Weight on one leg, hands folded together in front of her, head slightly tilted.` |
| `kangki-happy` | 雙手合掌 | `Palms pressed together happily in front of her chest, one heel lifted.` |
| `kangki-shy` | 抓住衣角 | `One hand clutching the hem of her T-shirt, the other arm at her side, head turned down.` |
| `kangki-hurt` | 低頭整理袖口 | `Head bowed, quietly adjusting one sleeve cuff with the other hand, shoulders low.` |

## 二、場景（48 張）

### 規格

- 直式 3:4，1536×2048，PNG 或高品質 JPG。
- **裁切**：手機會裁掉左右各約 10%，橫式和桌機會裁掉上方約 45%。重要的東西放在離頂端 40%–75% 的高度，不要貼邊。
- **留位置給人物**：人物站在正中央，腳踩在圖的下緣，四人同框時會占滿整個寬度。中央保持單純，下方約 25% 是空的地板或地面。
- **不要畫月亮**：月亮由程式畫上去，從第 1 天的細月慢慢變圓，到第 14 天滿月。夜空和窗外都留空。
- 不要有人物、文字、招牌字、品牌或看得懂的螢幕畫面。
- 清單上沒有的時段（例如 `kitchen-night`）不用生，由程式把同一張圖調色。
- 場景用色要比人物柔和，避免中央出現大片鮮豔的粉、黃、藍、綠、紫。

### 場景共用風格

```text
Background illustration for a visual novel, flat cut-paper style with large simple shapes, soft muted colors, gentle light and a quiet romantic mood. Setting: a small two-storey white seaside guesthouse on Jeju Island, South Korea, in October. Vertical 3:4 composition, eye-level camera, straight-on view. The center is calm and uncluttered so character sprites can stand there; the bottom quarter is empty floor or ground. Objects sit toward the left and right, away from the edges. No people, no text, no signs, no logos, no moon.
```

### 一樓

客廳四張是同一個房間，鏡頭和家具都要一樣：先生 `living`，再用它當參考圖改時段和天氣。

| 檔名 | 用在哪裡 | 英文描述 |
|---|---|---|
| `living` | 客廳，白天。入住、公開職業、約會早上 | `Bright open living room in daytime: a full-width floor-to-ceiling window facing the sea, with a wooden deck, a lawn and a low black volcanic-stone wall outside, a soft sofa on the left, a low wooden table and a floor lamp on the right, wooden floor.` |
| `living-night` | 客廳，晚上。第一印象投票 | `The same living room at night: the big window is dark like a mirror, the floor lamp glowing warm, soft shadows.` |
| `living-rain` | 客廳，白天下雨。全員關在屋裡 | `The same living room on a rainy day: rain streaking down the big window, grey sea, cool dim daylight, lamp on low.` |
| `living-storm` | 客廳，雨夜。玩德國心臟病、真心話 | `The same living room on a stormy night: heavy rain on the dark window, one warm lamp, a small silver table bell and a few face-down cards on the low table at the side.` |
| `kitchen` | 廚房，傍晚。喝麥茶、一起煮飯 | `Open kitchen at dusk: a long island counter across the middle distance, three warm pendant lamps above it, a small sea-view window on the left, open shelves with cups and jars, a back door with a glass pane on the right.` |
| `entrance` | 玄關，下午。第一次見面、插花、半夜講電話 | `Entrance hall: a wooden front door with frosted glass panes in the middle, dark grey stone floor tiles, a low shoe cabinet on the left with one white flower in a slim vase, a wooden step on the right with five identical pairs of indoor slippers.` |
| `laundry` | 洗衣間。找鑰匙、摺毛巾 | `Narrow laundry room: three front-loading machines in a row, a shelf above with five baskets of folded clothes, one small high window, clean warm light.` |
| `storage` | 儲藏室。找鑰匙、躲在棉被堆裡 | `Windowless storage room: tall shelves on both sides packed with folded quilts and pillows, a soft pile of quilts at the back, one hanging bulb, dim warm light.` |
| `garage` | 車庫，晚上。和孫完坐在舊車裡 | `Inside a small garage at night: an old boxy compact car seen from the side, a plain concrete wall, a rolled-down shutter on the right, two paint cans, one hanging bulb.` |

### 二樓與屋頂

樓梯在中間：左邊是三人房，右邊是雙人房，正對面是起居角。兩間房共用一條面海的長陽台。

| 檔名 | 用在哪裡 | 英文描述 |
|---|---|---|
| `room2` | 雙人房，晚上。睡前、半夜 | `Shared bedroom at night with exactly two single beds, one against each side wall, a small cabinet with a lit lamp between them, a tall window with curtains above the cabinet showing a dark sea and starry sky.` |
| `room2-rain` | 雙人房，下雨 | `The same two-bed room on a rainy afternoon: rain on the window, soft grey daylight, the lamp on low.` |
| `room3` | 三人房，晚上。睡前、半夜 | `Shared bedroom at night with exactly three single beds side by side in a row, small cabinets with lit lamps between them, a wide window with curtains showing a dark sea and starry sky.` |
| `room3-rain` | 三人房，下雨 | `The same three-bed room on a rainy afternoon: rain on the window, soft grey daylight, the lamps on low.` |
| `lounge` | 起居角，傍晚。五個行李箱停在這裡 | `Upstairs reading nook at dusk: a wide sea-view window, a long cushioned bench under it, a low bookcase packed with old books and a small lamp on the right, five suitcases lined up against the wall on the left.` |
| `lounge-night` | 起居角，晚上。打雷時琳坐在這裡 | `The same reading nook at night without the suitcases: dark window, warm lamp light on the bench.` |
| `balcony` | 陽台，傍晚。找鑰匙 | `Long second-floor balcony at dusk seen from one end: a white railing across the back, pale floor tiles, a deep eave above, one potted plant on the left, a pink and violet sky over the sea.` |
| `balcony-night` | 陽台，晚上 | `The same balcony at night: a starry sky with an empty area at the upper left, warm window light falling on the tiles from the right.` |
| `roof` | 屋頂，晚上。康琪練舞 | `Flat rooftop at night: a simple railing across the back, a cylindrical water tank on the right, a clothesline on the left, the dark sea beyond, a wide starry sky with an empty area at the upper left.` |
| `roof-dusk` | 屋頂，傍晚。找鑰匙 | `The same rooftop at dusk: a pink and violet sky, white sheets moving on the clothesline.` |

### 屋外

| 檔名 | 用在哪裡 | 英文描述 |
|---|---|---|
| `house` | 小屋外觀，下午。開場 | `A small white two-storey house with a flat roof on the right, a clothesline with white sheets and a water tank on the roof, a garage shutter beside the front door, a gravel forecourt in the foreground, low black volcanic-stone walls, the sea on the left, clear afternoon sky.` |
| `deck` | 木平台，傍晚。找鑰匙 | `Wooden deck in front of the house at dusk, facing the sea: folding chairs at both sides, a lawn, a low black volcanic-stone wall and a seawall beyond, pink and violet sky.` |
| `deck-day` | 木平台，白天。寫信、熟人來訪 | `The same deck in clear daylight: blue sky, calm bright sea, green lawn.` |
| `deck-night` | 木平台，晚上 | `The same deck at night: a starry sky with an empty area at the upper right, warm light from the house behind the camera.` |
| `garden` | 院子，晚上。柱現包紮小花 | `Back garden at night: a low black volcanic-stone wall across the back, the dark sea behind it, grass, a small cluster of wildflowers in the far right corner, dim light from an upstairs window.` |
| `garden-dusk` | 院子，傍晚 | `The same garden at dusk: the grass bending in the wind, pink and violet sky.` |
| `back` | 後門屋簷，下雨。等流浪狗、和小太陽視訊 | `Under a small wooden eave outside a kitchen back door on a rainy day: rain falling like a bead curtain from the edge of the eave, a wet lawn and a low black stone wall beyond, a small bowl of dry dog food on the step at the right.` |
| `back-night` | 後門屋簷，晚上，沒有下雨。餵狗、聊天 | `The same back door eave on a dry clear night: no rain, one small warm lamp under the eave, a dark lawn, the low black stone wall and the sea beyond, a small bowl on the step at the right.` |
| `night` | 夜晚的海。每晚收簡訊 | `Night view of the calm sea from the house: starry sky with an empty area at the upper right, dark headland in the foreground, a few soft reflections on the water.` |

### 海邊與約會地點

| 檔名 | 用在哪裡 | 英文描述 |
|---|---|---|
| `beach` | 沙灘，晚飯後。撿貝殼、等流浪狗 | `Quiet beach at late dusk: a concrete seawall on one side, a perfectly flat sea, the last pink and violet light on the horizon, a few small shells on the sand.` |
| `beach-dawn` | 沙灘，日出。琳練習回頭 | `The same beach at dawn: a pale pink sky, very small waves, a concrete seawall on one side, soft fresh light.` |
| `beach-day` | 沙灘，白天退潮。第二次約會 | `The same beach at low tide in bright daylight: a wide stretch of wet shining sand, blue sky, very small waves far out, a concrete seawall on one side.` |
| `beach-night` | 沙灘，晚上。半夜談心 | `The same beach at night with no lamps: dark blue-grey sand, black sea, thin white lines where the waves break, a starry sky with an empty area at the upper right.` |
| `pier` | 碼頭，晴天。和琳約會 | `A small concrete village pier reaching straight into the sea at midday: a deep blue sky without a single cloud, a few small fishing boats tied up on both sides, a picnic basket and a closed violet umbrella at one side.` |
| `field` | 芒草坡，白天。和柱現約會 | `A hillside covered in silver-white pampas grass moving in the wind, a narrow path through the middle, one small distant tree, pale autumn sky.` |
| `studio` | 老活動中心，白天。和康琪約會 | `Old village community hall used as a dance room: worn wooden floor, a large wall mirror reflecting only the empty room, one wooden chair at the side, warm daylight from high windows.` |
| `radio` | 社區電台，白天。和孫完約會 | `Tiny community radio booth: sound-absorbing panels, a desk with a microphone and a small fader mixer, two chairs, a red light glowing on the wall, a round wall clock with a completely blank face.` |
| `shelter` | 動物收容所，白天。和秀英約會 | `Clean modest animal shelter corridor: kennels along both sides, a wet concrete floor, a hose and rubber gloves at one side, a few dogs resting quietly as simple shapes, soft morning light.` |

### 市集、第二次約會與小島（第 6–11 天）

| 檔名 | 用在哪裡 | 英文描述 |
|---|---|---|
| `market` | 村子市集，白天。第 6 天擺攤 | `Small village weekend market on a narrow road near the sea: blue, white and coral cloth awnings over wooden stalls on both sides, a string of small plain pennants above, crates of tangerines on the left stall, buckets of flowers on the right stall, a strip of sea in the distance, an open sandy path in the middle.` |
| `greenhouse` | 溫室，白天。和柱現第二次約會 | `Inside a bright glass greenhouse: white frames and a peaked glass roof, half-open camellias in red, white and pink on both sides, a pale path running straight through the middle, soft humid light.` |
| `arcade` | 遊樂場。和康琪約會（金琳線） | `Small old-fashioned arcade room with pink tube lights: a dance machine with floor arrows on the left, a claw machine full of round plush toys on the right, dark purple carpet with a star pattern, all screens showing only plain color shapes.` |
| `lighthouse` | 小島燈塔，白天。第 11 天 | `A white lighthouse with a small red roof standing on the right side, black volcanic rocks and sea behind it, windswept grass in front, a wooden railing on the left hung with many small blank wooden plaques.` |
| `inn` | 小島民宿房間，晚上。第 11 天過夜 | `Small old island guesthouse room at night: thin wooden plank wall on the right, folded floor bedding stacked on the left, a low cabinet with a warm lamp, a small window on the left showing a dark sea and the leaves of a tangerine tree with a few fruits, empty sky in the window.` |

### 最後一夜與結局

`lanterns` 和 `unlit` 會在劇情中直接切換，除了燈亮或不亮，兩張必須完全一樣。

| 檔名 | 用在哪裡 | 英文描述 |
|---|---|---|
| `lanterns` | 沙灘，最後一夜。燈籠亮著 | `Night beach seen from above the seawall: five paper lanterns standing on the sand in a gentle curve along the waterline, evenly and widely spaced, each glowing warm, the middle one farthest away, a calm dark sea, a starry sky with an empty area in the upper middle.` |
| `unlit` | 同一片沙灘，燈全部熄滅 | `Exactly the same beach and the same five lanterns, all of them switched off and seen only as dark shapes, cool pale moonlight on the sand, no moon visible.` |
| `shop` | 柱現的花店，早上。秀英線與柱現線結局 | `Small flower shop early in the morning: a half-raised metal shutter at the entrance in the middle with soft light coming in underneath, shelves of fresh flowers in simple pots on both sides, wooden counters at the left and right, cool fresh light.` |
| `theater` | 劇場，晚上。康琪的演出 | `Theater stage seen from the front rows: deep red curtains on both sides and along the top, one soft spotlight on an empty wooden stage, the backs of dark empty seats at the bottom.` |
| `airport` | 機場，白天。秀英和琳的結局 | `Bright airport departure hall: a wide window with a large plain white airplane outside, rows of blue-grey seats at the left and right, a dark information board above showing only simple color bars, pale shiny floor.` |
| `set` | 國外片場，下雪的夜晚。金琳線與柱現線結局 | `Outside a film studio building on a snowy night: a large studio light on a tripod on the left shining across falling snow, a grey building with a warm lit doorway on the right, snow-covered ground, distant city windows.` |

`radio` 的時鐘在劇情裡停在 11:59，指針由程式畫上去，所以鐘面要留空。

## 三、封面與圖示（4 張）

標題文字和月亮都由程式疊上去，圖裡不要出現。

| 檔名 | 尺寸 | 用途 | 英文描述 |
|---|---|---|---|
| `title-portrait` | 1440×2560 | 手機標題畫面 | `Vertical key art: five women seen from behind as small silhouettes standing in a row on a night beach, looking at the sea. The figures stand between 48% and 68% of the height. The top 45% is an empty starry sky, the bottom 30% is plain dark sand.` |
| `title-landscape` | 2560×1440 | 桌機標題畫面 | `Horizontal key art of the same scene: the five small silhouettes stand in a row between 48% and 75% of the height, with wide empty starry sky above and plain dark sand below.` |
| `share` | 1200×630 | 貼連結給朋友時的預覽圖 | `Wide banner of the same night beach: the five small silhouettes grouped on the right half, calm empty sky on the left half for a title.` |
| `icon` | 1024×1024 | 手機桌面圖示 | `Minimal app icon: a small golden table bell in front of a large pale full moon on a deep navy background, flat cut-paper style, centered, no border.` |

- 前三張接在「場景共用風格」後面，並附上五人的 `normal` 當參考圖。這三張需要人物，請把共用風格裡的 `Vertical 3:4 composition` 和 `No people` 刪掉。
- 五個人由左到右：柱現、康琪、孫完、秀英、琳。
- `icon` 單獨使用，不接共用風格；它是唯一可以畫月亮的圖。

## 驗收

每批完成後檢查：

- 五人縮小到 40 像素高，仍然只看輪廓就能分出來。
- 同一角色的四張圖疊在一起，頭身比例、鞋子和服裝沒有變。
- 臉上沒有五官，手指數量正常，代表物沒有消失或換邊得很突兀。
- 把人物放到最亮（`living`）和最暗（`night`）的場景上，都看得清楚。
- `room2` 剛好兩張單人床、`room3` 剛好三張，沒有雙人床。
- `lanterns` 和 `unlit` 疊在一起，燈籠、海岸線和地平線的位置完全相同。
- 場景裡沒有月亮、文字和人物（`title-portrait`、`title-landscape`、`share` 的五人除外）。
