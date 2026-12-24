// 第 5–14 天共用：個人事件的位置、重新分房、結局判定、探索文字。劇情大綱見 docs/story-outline.md。

// 個人事件看過幾段（第 5、6、9 天的探索）
VAR e_hyun = 0
VAR e_kangki = 0
VAR e_wan = 0
VAR e_suyoung = 0
VAR e_lin = 0

VAR said = false
VAR told = ""
VAR letter = ""
VAR kept = ""
VAR signed = false
VAR seat = ""
VAR redrawn = 0

// true 滿月、hand 牽手、other 她走向別人、missed 錯過、alone 獨自離開、chaos 修羅場
VAR ending = ""
VAR end_who = ""

=== function name_of(who) ===
{ who:
- "hyun":
    ~ return "柱現"
- "kangki":
    ~ return "康琪"
- "wan":
    ~ return "孫完"
- "suyoung":
    ~ return "秀英"
- "lin":
    ~ return "琳"
}
~ return ""

=== function h_of(who) ===
{ who:
- "hyun":
    ~ return h_hyun
- "kangki":
    ~ return h_kangki
- "wan":
    ~ return h_wan
- "suyoung":
    ~ return h_suyoung
- "lin":
    ~ return h_lin
}
~ return 0

=== function t_of(who) ===
{ who:
- "hyun":
    ~ return t_hyun
- "kangki":
    ~ return t_kangki
- "wan":
    ~ return t_wan
- "suyoung":
    ~ return t_suyoung
- "lin":
    ~ return t_lin
}
~ return 0

=== function o_of(who) ===
{ who:
- "hyun":
    ~ return o_hyun
- "kangki":
    ~ return o_kangki
- "wan":
    ~ return o_wan
- "suyoung":
    ~ return o_suyoung
- "lin":
    ~ return o_lin
}
~ return 0

=== function p_of(who) ===
{ who:
- "hyun":
    ~ return p_hyun
- "kangki":
    ~ return p_kangki
- "wan":
    ~ return p_wan
- "suyoung":
    ~ return p_suyoung
- "lin":
    ~ return p_lin
}
~ return ""

// 兩位嘉賓互相喜歡
=== function mutual(a, b) ===
~ return rings_other(a) && rings_other(b) && p_of(a) == b && p_of(b) == a

// 目前最喜歡玩家的人；都沒有就回傳空字串
=== function top_fan() ===
~ temp best = 19
~ temp who = ""
{ rings_me("hyun") && h_hyun > best:
    ~ best = h_hyun
    ~ who = "hyun"
}
{ rings_me("kangki") && h_kangki > best:
    ~ best = h_kangki
    ~ who = "kangki"
}
{ rings_me("wan") && h_wan > best:
    ~ best = h_wan
    ~ who = "wan"
}
{ rings_me("suyoung") && h_suyoung > best:
    ~ best = h_suyoung
    ~ who = "suyoung"
}
{ rings_me("lin") && h_lin > best:
    ~ best = h_lin
    ~ who = "lin"
}
~ return who

// 喜歡玩家、上次約會卻沒有輪到的人
=== function jealous_one() ===
{ rings_me("lin") && date_with != "lin":
    ~ return "lin"
}
{ rings_me("suyoung") && date_with != "suyoung":
    ~ return "suyoung"
}
{ rings_me("wan") && date_with != "wan":
    ~ return "wan"
}
{ rings_me("hyun") && date_with != "hyun":
    ~ return "hyun"
}
{ rings_me("kangki") && date_with != "kangki":
    ~ return "kangki"
}
~ return ""

// ---------- 個人事件的位置：每個人的地點固定，彼此不重複 ----------
=== function spot(who) ===
{ who:
- "hyun":
    { e_hyun:
    - 0:
        ~ return "garden"
    - 1:
        ~ return "balcony"
    }
    ~ return "entrance"
- "kangki":
    { e_kangki:
    - 0:
        ~ return "laundry"
    - 1:
        ~ return "roof"
    }
    ~ return "lounge"
- "wan":
    { e_wan:
    - 0:
        ~ return "garage"
    - 1:
        ~ return "storage"
    }
    ~ return "kitchen"
}
{ who == "lin" && pov == "hyun":
    { e_lin:
    - 0:
        ~ return "garden"
    - 1:
        ~ return "balcony"
    }
    ~ return "entrance"
}
~ temp n = e_lin
{ who == "suyoung":
    ~ n = e_suyoung
}
{ n:
- 0:
    ~ return "beach"
- 1:
    ~ return "deck"
}
~ return "back"

=== function spread() ===
~ places(spot("hyun"), spot("kangki"), spot("wan"), spot("suyoung"), spot("lin"))
~ put(pov, "living")

// 約會對象；和上一次約會的人不同，曖昧度加一
=== function go_out(who) ===
{ date_with != "" && date_with != who:
    ~ flirt = clamp(flirt + 1, 10)
}
~ apart(who)
~ trip(who)

// 第 7 天重新分房：1 兩人互選、2 別人互選、0 維持原樣
=== function redraw(who) ===
{ rings_me(who):
    ~ pair_up(pov, who)
    ~ return 1
}
{ mutual("hyun", "kangki"):
    ~ pair_up("hyun", "kangki")
    ~ return 2
}
{ mutual("wan", "lin"):
    ~ pair_up("wan", "lin")
    ~ return 2
}
{ mutual("wan", "suyoung"):
    ~ pair_up("wan", "suyoung")
    ~ return 2
}
~ return 0

// ---------- 結局判定 ----------
=== function verdict(who) ===
~ end_who = who
~ temp h = h_of(who)
~ temp t = t_of(who)
~ temp o = o_of(who)
{
- flirt >= 8:
    ~ ending = "chaos"
- h >= 85 && t >= 60 && h >= o && kept == who:
    ~ ending = "true"
- h >= 70 && t >= 45 && h >= o:
    ~ ending = "hand"
- o > h && o >= 50:
    ~ ending = "other"
- else:
    ~ ending = "missed"
}
~ return ending

=== finale ===
# end
十四天的錄影，到這裡結束。
-> END

// ---------- 第 5 天以後的探索 ----------
=== look_late ===
{ here:
- "living":
    -> living ->
- "kitchen":
    -> kitchen ->
- "entrance":
    -> entrance ->
- "laundry":
    -> laundry ->
- "storage":
    -> storage ->
- "garage":
    -> garage ->
- "back":
    -> back ->
- "deck":
    -> deck ->
- "garden":
    -> garden ->
- "beach":
    -> beach ->
- "lounge":
    -> lounge ->
- "balcony":
    -> balcony ->
- "roof":
    -> roof ->
- else:
    -> bedroom ->
}
->->

= living
# bg:living-night # clear
客廳的落地燈亮著，沙發上的五個抱枕已經沒有人在排了，東一個西一個，看得出來昨天誰坐在哪裡。
{ pov == "suyoung":
    {我坐在最靠邊的位子上，忽然發現，這幾天我已經不挑這個位子坐了。|矮桌底下有一枝掉了的筆，筆蓋上有咬過的痕跡。我把它放回桌上，朝著它主人平常坐的那一邊。}
- else:
    {我試坐了每一個人的位子！柱現姐姐的位子看得到門，康琪姐姐的離廚房最近。坐過才知道，大家都在顧什麼。|落地窗上有一排指印，剛好五個人的高度。我把手貼上去，最矮的那個就是我。}
}
->->

= kitchen
# bg:kitchen-night # clear
中島上只開著一盞吊燈。瀝水架上倒扣著五個杯子，窗外很黑，聽得見海浪和冰箱的聲音。
{ pov == "suyoung":
    {杯子上不知道什麼時候貼了名字。我的那一個，旁邊還畫了一隻很圓的狗。|冰箱裡有一盒草莓，上面貼著「一人四顆」，底下有人用不同的筆寫：「騙人，是五顆。」}
    ~ gain("kangki", 0, 1)
- else:
    {白板上的菜單，每一道旁邊都有人寫「不吃蔥」，寫了四天了。康琪姐姐在最下面畫了一根哭泣的蔥。|我偷喝了一口康琪姐姐煮的麥茶，再把水加回去。隔天壺上多了一張紙條：「想喝就喝，不用補水。」}
    ~ gain("kangki", 0, 1)
}
->->

= entrance
# bg:entrance-night # clear
玄關的感應燈亮起來。石板地剛擦過，還有一點濕，台階邊排著五雙室內拖。
{ pov == "suyoung":
    {第一天五雙都一樣，現在每一雙都踩出了自己的形狀。我不用看名字，也分得出誰在家。|鞋櫃上的花又換過了。這次插的是路邊的野草，插得很認真。}
    ~ gain("hyun", 0, 1)
- else:
    {我把五雙拖鞋排成一個圈，看起來好像在開會。然後我聽見製作人咳嗽，趕快排回去。|鞋櫃上的花換成了紫色的。是巧合嗎？柱現姐姐做的事情，應該沒有巧合吧！}
    ~ gain("hyun", 0, 1)
}
->->

= laundry
# bg:laundry # clear
洗衣間還是一樣暖，烘衣機剛停，玻璃門上蒙著一層霧。架子上五個籃子，衣服已經不太分得清是誰的了。
{ pov == "suyoung":
    {我的籃子裡混進一隻別人的襪子，藍色的，後跟破了一個小洞。我把洞補好，再放回去。|機器上面擺著一張排班表。本來每天都是康琪的名字，今天有兩格被人塗掉，換成了別人。}
    ~ gain("wan", 0, 1)
- else:
    {我在霧上面畫了五個火柴人，畫到柱現姐姐的時候，特別多畫了兩條粗眉毛！|我學康琪姐姐摺毛巾，摺了三條。第一條像枕頭，第二條像包子，第三條終於像毛巾了！}
}
->->

= storage
# bg:storage # clear
儲藏室裡還是聽不見任何聲音。棉被堆成的那座牆又長高了，最上面放著一盞小夜燈。
{ pov == "suyoung":
    {夜燈底下壓著一張紙：「借用本空間，請留下一句真話。」我想了很久，寫了又摺起來，塞進棉被最裡面。|牆上用膠帶貼了一張手寫的節目表，每一個時段都寫著同樣兩個字：「安靜」。}
- else:
    {我把耳朵貼在棉被上，聽見自己的心跳，好快。它好像比我更早知道，今天要去找誰。|夜燈旁邊放了一包洋芋片，上面寫「錄音中請勿咀嚼」。我偷吃了一片，真的好大聲！}
}
->->

= garage
# bg:garage # clear
車庫的燈泡接觸不良，要拍一下才會亮。那台舊車停在老位置，擋風玻璃上有人用手指畫了一條公路。
{ pov == "suyoung":
    {公路一路畫到玻璃邊緣，終點寫著「還沒想到」。我在旁邊補了一隻坐在副駕駛座的狗。|後座多了一個抱枕和一條毯子。看來有人睡不著的時候，會開車到很遠的地方，然後在原地醒過來。}
    ~ gain("wan", 0, 1)
- else:
    {里程表停在一個很漂亮的數字。我對它說，等我回來，你要再多跑一點喔。說完才發現，我說了「等我回來」。|我坐進後座，假裝自己是乘客。司機先生，請到十四天以後。……不對，請先不要到。}
}
->->

= back
# bg:back-night # clear
後門的屋簷下多了一張小板凳。草地暗暗的，矮牆外面浪聲很近，門邊的小碗已經空了，舔得乾乾淨淨。
{ pov == "suyoung":
    {草地上有一排小小的腳印，走到碗邊，又繞到門口轉了一圈才離開。牠開始會看門裡面有誰了。|我把碗裝滿，往後退了三公尺坐下來等。牠沒有來，不過矮牆後面有一雙眼睛，亮了一下。}
- else:
    {我把碗裝得滿滿的，還多放了一塊沒有調味的雞肉。加油，流浪狗！我們都要勇敢一點！|板凳上放著一條舊毛巾，摺得很小。我知道是誰放的，也知道她是要給誰用的。}
    ~ gain("suyoung", 0, 1)
}
->->

= deck
# bg:deck-night # clear
木平台上的五張摺疊椅，不知道什麼時候圍成了一個圓。月亮比第一天胖了很多，把海面照出一條白色的路。
{ pov == "suyoung":
    {我數了數，椅子和椅子中間，剛好都隔著一個人伸手就碰得到的距離。|小桌上有五個杯子的水痕，其中兩個疊在一起。我用袖子把它們擦掉，又有點後悔。}
- else:
    {月亮變胖了！我第一天來的時候，它還像指甲。也就是說，日子真的有在過。我一點都不想知道這件事。|我躺在平台正中間，伸開手腳。木板好涼，天空好大，我好小。好，充電完畢！}
}
->->

= garden
# bg:garden # clear
院子裡沒有燈，要站一會才看得清楚。風把草吹向同一邊，最角落那叢小花旁邊，多了一圈撿來的白石頭。
{ pov == "suyoung":
    {第二天包紮過的那一株，已經可以自己站好了。有人把竹籤拆下來，留了一小截膠帶當記號。|石頭圍得很整齊，只有一個缺口，剛好是一個人蹲下來的寬度。}
    ~ gain("hyun", 0, 1)
- else:
    {我數了數，圍著花的石頭有十四顆，其中幾顆已經翻過來了。原來有人用這個在數日子！|我蹲在花旁邊，跟它們報告今天發生的事。它們聽得很認真，風一吹還會點頭。}
}
->->

= beach
# bg:beach-night # clear
跨過海堤就是沙灘。晚上的海是黑色的，只有浪碎開的地方是白的，沙子踩下去又冰又軟。
{ pov == "suyoung":
    {沙灘上有一行很長的腳印，走到水邊就停住了，又原路走回來。看尺寸，不太像是狗。|我對著海說了一句話。浪剛好打上來，連我自己都沒有聽見。那就當作練習好了。}
- else:
    {我撿到一顆完整的貝殼，對著月光看，裡面是粉紅色的！放進口袋的時候，它跟另外七顆撞在一起，叮叮噹噹。|我在沙灘上寫了一個很大的「等」，還沒寫完就被浪拿走了。好啦，我知道不可以寫。}
}
->->

= lounge
# bg:lounge-night # clear
起居角的檯燈照著長椅和矮櫃。窗戶開了一條縫，風把留言簿吹得一頁一頁自己翻。
{ pov == "suyoung":
    {留言簿多了新的一頁：「這裡有五個人，都很會照顧別人，都不太會說話。」沒有署名，字寫得很輕。|書櫃裡有一本小說夾著緞帶，緞帶的位置又往後移了三十頁。有人昨天一定又熬夜了。}
- else:
    {我把看完的小說放回書櫃，在最後一頁夾了一張紙條：「後面會哭，請準備衛生紙。」|留言簿上有人寫：「想記住今天的風。」我在下面寫：「我也是！」然後想了想，把驚嘆號塗掉了。}
}
->->

= balcony
# bg:balcony-night # clear
長長的陽台上，兩間房的窗戶各透出一塊燈光，照在地磚上。欄杆還是涼的，一摸就有鹽的味道。
{ pov == "suyoung":
    {兩塊燈光中間，有一段暗暗的地方。我站進去，才發現從這裡看海最清楚。|有人把花盆搬到了陽台正中間，剛好在兩間房的一半。澆水的人，就一定要走出來了。}
- else:
    {我又走了一次，還是二十六步！可是今天走到一半，我就開始希望它長一點。|花盆底下還留著第一天那個小鐵盒的印子，圓角的。才幾天前的事，怎麼好像上一集了！}
}
->->

= roof
# bg:roof # clear
推開鐵門，風一下子灌進來。屋頂上只有水塔、曬衣繩和一整圈黑色的海，月亮比站在院子裡看到的更近。
{ pov == "suyoung":
    {水泥地上用粉筆畫了五個小圈，每一圈旁邊都寫著拍子。最中間那一圈，沒有寫字。|曬衣繩上夾著一條忘了收的毛巾。我把它收下來，摺成康琪教我的樣子。}
- else:
    {我站在屋頂正中間轉了一圈。前面是海，後面是村子，左邊是機場的方向。我停在右邊。|我對著海大喊：「你好！」等了好久，海都沒有回答。可是樓下有人喊：「小聲一點！」}
}
->->

= bedroom
{ room_of(pov) == "room2":
    # bg:room2 # clear
- else:
    # bg:room3 # clear
}
房間裡沒有人，檯燈還亮著。床鋪得很整齊，矮櫃上放著水杯、髮圈和一本翻開的書，已經很像一個家了。
{ pov == "suyoung":
    {我把小太陽的照片從手機裡找出來，看了三張就停了。這幾天，我好像沒有那麼常看了。|我坐在床邊，聽隔壁的水聲、樓下的腳步聲。大概再過幾天，我就會開始想念這些聲音。}
- else:
    {我把枕頭底下的劇本拿出來，翻到最後一頁，又放回去。它現在是平的了，反而更難假裝沒有這回事。|我打開行李箱，把冬天的外套往最底下塞。那是要穿去很遠的地方的，現在先不要看到它。}
}
->->

// 玩家目前心動最高的對象（不管她喜歡誰）
=== function fav() ===
~ temp best = -1
~ temp who = "hyun"
{ pov != "hyun" && h_hyun > best:
    ~ best = h_hyun
    ~ who = "hyun"
}
{ pov != "kangki" && h_kangki > best:
    ~ best = h_kangki
    ~ who = "kangki"
}
{ pov != "wan" && h_wan > best:
    ~ best = h_wan
    ~ who = "wan"
}
{ pov != "suyoung" && h_suyoung > best:
    ~ best = h_suyoung
    ~ who = "suyoung"
}
{ pov != "lin" && h_lin > best:
    ~ best = h_lin
    ~ who = "lin"
}
~ return who

// 有沒有對她說出口（第 10 天）
VAR spoke = false
