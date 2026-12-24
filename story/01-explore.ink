// 位置、分房與自由探索。地點代號與 src/house.ts 相同；"out" 代表外出。

VAR loc_hyun = "out"
VAR loc_kangki = "out"
VAR loc_wan = "out"
VAR loc_suyoung = "out"
VAR loc_lin = "out"

// room2 雙人房、room3 三人房；空字串代表還沒分房
VAR room_hyun = ""
VAR room_kangki = ""
VAR room_wan = ""
VAR room_suyoung = ""
VAR room_lin = ""

// 熄燈後地圖停止更新
VAR map_on = true

// 自由探索：slots 還能逛幾間空房間、seen 這次逛過哪裡、here 現在走進哪裡
VAR slots = 0
VAR seen = ""
VAR here = ""
VAR here_who = ""
VAR on_meet = -> nobody

=== nobody ===
-> DONE

=== function put(who, p) ===
{ who:
- "hyun":
    ~ loc_hyun = p
- "kangki":
    ~ loc_kangki = p
- "wan":
    ~ loc_wan = p
- "suyoung":
    ~ loc_suyoung = p
- "lin":
    ~ loc_lin = p
}

// 依序：柱現、康琪、孫完、秀英、琳
=== function places(a, b, c, d, e) ===
~ loc_hyun = a
~ loc_kangki = b
~ loc_wan = c
~ loc_suyoung = d
~ loc_lin = e

=== function all_at(p) ===
~ places(p, p, p, p, p)

=== function to_rooms() ===
~ places(room_hyun, room_kangki, room_wan, room_suyoung, room_lin)

// 約會日：玩家和對象外出，其他人留在屋子附近
=== function trip(who) ===
~ places("garden", "roof", "storage", "beach", "lounge")
~ put(who, "out")
~ put(pov, "out")

=== function room_of(who) ===
{ who:
- "hyun":
    ~ return room_hyun
- "kangki":
    ~ return room_kangki
- "wan":
    ~ return room_wan
- "suyoung":
    ~ return room_suyoung
- "lin":
    ~ return room_lin
}
~ return ""

=== function set_room(who, r) ===
{ who:
- "hyun":
    ~ room_hyun = r
- "kangki":
    ~ room_kangki = r
- "wan":
    ~ room_wan = r
- "suyoung":
    ~ room_suyoung = r
- "lin":
    ~ room_lin = r
}

// a 和 b 住雙人房，其他三人住三人房
=== function pair_up(a, b) ===
~ set_room("hyun", "room3")
~ set_room("kangki", "room3")
~ set_room("wan", "room3")
~ set_room("suyoung", "room3")
~ set_room("lin", "room3")
~ set_room(a, "room2")
~ set_room(b, "room2")

// 是不是玩家的室友
=== function mate(who) ===
{ who == pov || room_of(pov) == "":
    ~ return false
}
~ return room_of(who) == room_of(pov)

=== function join(s, name) ===
{ s == "":
    ~ return name
}
~ return s + "和" + name

// 雙人房的兩個人
=== function duo() ===
~ temp s = ""
{ room_hyun == "room2":
    ~ s = join(s, "柱現")
}
{ room_kangki == "room2":
    ~ s = join(s, "康琪")
}
{ room_wan == "room2":
    ~ s = join(s, "孫完")
}
{ room_suyoung == "room2":
    ~ s = join(s, "秀英")
}
{ room_lin == "room2":
    ~ s = join(s, "琳")
}
~ return s

// 同房每晚：室友對玩家信任 +1；在意的人就睡在旁邊，好感多 +1
=== function share_room() ===
{ mate("hyun"):
    ~ gain("hyun", 0, 1)
}
{ mate("kangki"):
    ~ gain("kangki", 0, 1)
}
{ mate("wan"):
    ~ gain("wan", 0, 1)
}
{ mate("suyoung"):
    ~ gain("suyoung", 0, 1)
}
{ mate("lin"):
    ~ gain("lin", 0, 1)
}
{ room_hyun == room_of(p_hyun):
    ~ o_hyun = clamp(o_hyun + 1, 100)
}
{ room_kangki == room_of(p_kangki):
    ~ o_kangki = clamp(o_kangki + 1, 100)
}
{ room_wan == room_of(p_wan):
    ~ o_wan = clamp(o_wan + 1, 100)
}
{ room_suyoung == room_of(p_suyoung):
    ~ o_suyoung = clamp(o_suyoung + 1, 100)
}
{ room_lin == room_of(p_lin):
    ~ o_lin = clamp(o_lin + 1, 100)
}

// ---------- 自由探索 ----------
=== function who_at(p) ===
{ pov != "hyun" && loc_hyun == p:
    ~ return "hyun"
}
{ pov != "kangki" && loc_kangki == p:
    ~ return "kangki"
}
{ pov != "wan" && loc_wan == p:
    ~ return "wan"
}
{ pov != "suyoung" && loc_suyoung == p:
    ~ return "suyoung"
}
{ pov != "lin" && loc_lin == p:
    ~ return "lin"
}
~ return ""

// 今天沒有人在的時候，能不能進去逛
=== function open_place(p) ===
{ p == "room2" || p == "room3":
    ~ return p == room_of(pov)
}
~ temp closed = "beach garden deck roof"
{ day:
- 1:
    ~ closed = "beach kitchen back"
- 2:
    ~ closed = "back"
}
{ day <= 4 && closed ? p:
    ~ return false
}
~ return true

=== function can_go(p) ===
{ who_at(p) != "":
    ~ return true
}
{ slots <= 0 || seen ? p:
    ~ return false
}
~ return open_place(p)

// 呼叫前先設定大家的位置與 on_meet，再 -> explore_start
// 第 5 天以後沒有人在時走 explore_late。explore 與 look 的步驟數不可增減，否則試玩版的存檔會接不上
=== function arrive(p) ===
~ temp who = who_at(p)
{ who == "" && pov == "hyun":
    // 柱現的探索文字另外寫在 35-hyun-shared.ink；先記住原本要去的事件
    ~ meet_next = on_meet
    ~ on_meet = -> hy_explore
    ~ return "look"
}
{ who == "" && day > 4:
    ~ return "nobody"
}
~ return who

=== explore_late ===
~ here_who = ""
~ slots = slots - 1
~ seen = seen + " " + here
-> look_late ->
-> explore

=== explore_start ===
~ slots = 3
~ seen = ""
-> explore

=== explore ===
{ day == 1:
    { slots:
    - 3: 十五分鐘，從現在開始。先去哪裡找？
    - 2: 還有十分鐘。接下來找哪裡？
    - 1: 剩下五分鐘。再找一個地方。
    - else: 快沒時間了。有人的地方，好像傳來了什麼動靜。
    }
- else:
    { slots:
    - 3: 離集合還有一個小時。要去哪裡走走？
    - 2: 還有四十五分鐘。再去哪裡看看？
    - 1: 還有半小時。再逛一個地方，或去找一個人。
    - else: 只剩十五分鐘。該去找一個人了。
    }
}
+ {can_go("living")} [客廳 #go:living]
    ~ here = "living"
+ {can_go("kitchen")} [廚房 #go:kitchen]
    ~ here = "kitchen"
+ {can_go("entrance")} [玄關 #go:entrance]
    ~ here = "entrance"
+ {can_go("laundry")} [洗衣間 #go:laundry]
    ~ here = "laundry"
+ {can_go("storage")} [儲藏室 #go:storage]
    ~ here = "storage"
+ {can_go("garage")} [車庫 #go:garage]
    ~ here = "garage"
+ {can_go("back")} [後門屋簷 #go:back]
    ~ here = "back"
+ {can_go("deck")} [木平台 #go:deck]
    ~ here = "deck"
+ {can_go("garden")} [院子 #go:garden]
    ~ here = "garden"
+ {can_go("beach")} [沙灘 #go:beach]
    ~ here = "beach"
+ {can_go("room3")} [三人房 #go:room3]
    ~ here = "room3"
+ {can_go("lounge")} [起居角 #go:lounge]
    ~ here = "lounge"
+ {can_go("room2")} [雙人房 #go:room2]
    ~ here = "room2"
+ {can_go("balcony")} [陽台 #go:balcony]
    ~ here = "balcony"
+ {can_go("roof")} [屋頂 #go:roof]
    ~ here = "roof"
- ~ put(pov, here)
~ here_who = arrive(here)
{ here_who != "":
    { here_who == "nobody":
        -> explore_late
    }
    -> on_meet
}
~ slots = slots - 1
~ seen = seen + " " + here
-> look ->
-> explore

=== look ===
{ here:
- "living":
    -> look_living ->
- "kitchen":
    -> look_kitchen ->
- "entrance":
    -> look_entrance ->
- "laundry":
    -> look_laundry ->
- "storage":
    -> look_storage ->
- "garage":
    -> look_garage ->
- "back":
    -> look_back ->
- "deck":
    -> look_deck ->
- "garden":
    -> look_garden ->
- "lounge":
    -> look_lounge ->
- "balcony":
    -> look_balcony ->
- "roof":
    -> look_roof ->
- else:
    -> look_room ->
}
->->

// ---------- 一樓 ----------
=== look_living ===
{ day:
- 1:
    # bg:living-dusk # clear
    客廳空下來以後，顯得特別大。夕陽從整面落地窗斜斜照進來，沙發、矮桌和木地板都變成橘色的。
    { pov == "suyoung":
        我把抱枕一個一個翻過來，底下只有一顆掉了的大衣鈕釦。我把它放在矮桌最顯眼的地方，等主人來認領。
        ~ gain("hyun", 0, 1)
    - else:
        這張沙發可以躺三個我！我真的躺下去試了一下。抱枕底下沒有鑰匙，天花板上倒是有一台攝影機，正對著我的臉。
    }
- 2:
    # bg:living-night # clear
    客廳只留了一盞落地燈。白天看得到海的那面窗，現在像一面黑色的鏡子，只有浪聲還在。
    { pov == "suyoung":
        白板上寫著明天的菜單，是康琪的字。最底下有一行小小的「誰不吃蔥？」，後面已經有人補了兩個名字。
    - else:
        白板上寫著明天的菜單，旁邊還有空位。我畫了一顆星星，想一想又多畫四顆，剛好一人一顆。
    }
- else:
    # bg:living-rain # clear
    雨打在落地窗上，海和天空糊成同一種灰色。沙發上還留著大家坐過的痕跡，每一個都離得好遠。
    { pov == "suyoung":
        矮桌底下塞著一盒桌遊，盒蓋上畫滿了水果。看來已經有人想好今天晚上要玩什麼了。
    - else:
        我把五個抱枕圍成一圈，自己坐在正中間。怎麼看都像在召喚什麼，我趕快把它們放回去。
    }
}
->->

=== look_kitchen ===
{ day:
- 2:
    # bg:kitchen-night # clear
    中島上面三盞吊燈，現在只亮著中間那一盞。瀝水架上的碗還在滴水，空氣裡留著晚餐的味道。
    { pov == "suyoung":
        冰箱門上貼了一張便條：「湯在第二層。加過水了。」字很直，沒有寫名字，可是我猜得到是誰。
    - else:
        冰箱裡有一小盤煎餅，用保鮮膜包得好好的，上面貼著「琳做的」。我還以為大家早就偷偷倒掉了。
        ~ gain("kangki", 0, 1)
    }
- else:
    # bg:kitchen-rain # clear
    下雨天的廚房有點暗。水壺剛剛燒開，還在冒著白煙，窗邊晾了一排擦手巾，一共五條。
    { pov == "suyoung":
        其中一條印著小狗。那是我從收容所帶來的，昨天沾到湯，隨手放在水槽邊，已經被人洗乾淨了。
        ~ gain("kangki", 0, 1)
    - else:
        水壺旁邊排了五個杯子，其中一個已經放好蜂蜜。是要給誰的呢？我聞了一下，忍住了。真的忍住了。
    }
}
->->

=== look_entrance ===
{ day:
- 1:
    # bg:entrance-dusk # clear
    玄關的石板地涼涼的，門上的毛玻璃透進一點夕陽。靠牆的鞋櫃上，早上那枝花已經站得筆直。
    { pov == "suyoung":
        我把鞋櫃一格一格打開。高跟鞋、涼鞋、短靴，還有一雙鞋底快要磨平的帆布鞋。
        沒有鑰匙。不過光看鞋子，也像先認識了大家一遍。
    - else:
        鞋櫃上，我的涼鞋並排站得好整齊，扣子也都扣著，是秀英小姐放的。我自己從來沒有放得這麼好過。
        ~ gain("suyoung", 0, 1)
    }
- else:
    # bg:entrance-night # clear
    玄關的感應燈慢了半拍才亮。門縫底下鑽進一點風，台階上脫著兩雙室內拖，看來有人還在外面。
    { pov == "suyoung":
        旁邊工作人員室的門關著，門縫透出藍色的光，有人在裡面小聲說：「一號機換電池。」
        原來晚上醒著的不只有我們。
    - else:
        工作人員室的門縫透出藍色的光！我把耳朵貼上去，門忽然開了。製作人端著泡麵，低頭看我。
        我：「我、我在找廁所！」
    }
}
->->

=== look_laundry ===
# bg:laundry # clear
洗衣間很窄，三台洗衣機並排，空氣暖暖的，有洗衣精的香味。牆上的架子放了五個籃子，都貼好了名字。
{ pov == "suyoung":
    我的外套已經洗好，摺得四四方方，連上面的狗毛都黏得一根不剩。
    一定是康琪。可是那幾根毛，我其實是捨不得清掉的。
- else:
    我的洋裝洗好了！還用衣架掛著，兩邊的蓬蓬袖裡塞了毛巾，把形狀撐得圓圓的。
    做到這種程度的人，全屋只有康琪姐姐一個。
}
~ gain("kangki", 0, 1)
->->

=== look_storage ===
# bg:storage # clear
儲藏室在走廊最裡面，沒有窗戶。架子從地板一直疊到天花板，全是備用的棉被和枕頭，聲音一進來就不見了。
{ pov == "suyoung":
    我小聲叫了一次「小太陽」。沒有回音，也沒有腳步聲跑過來。我站了一會，把門輕輕帶上。
- else:
    我對著棉被說：「我要出國了。」沒有人聽見。我又說了一次，還是沒有人聽見。
    好，練習結束。
}
->->

=== look_garage ===
# bg:garage # clear
{ day:
- 1:
    推開走廊盡頭的鐵門，就是車庫。一台方頭方腦的舊車佔掉大半空間，牆邊放著兩個油漆桶，有股機油的味道。
    { pov == "suyoung":
        我蹲下來看車底。沒有鑰匙，也沒有躲著的貓。都到這裡了，我還是多檢查了一次輪胎後面。
    - else:
        車門沒有鎖！我坐進駕駛座，握著方向盤，假裝自己正在逃婚。可惜置物箱裡只有一張過期的地圖。
    }
- else:
    雨打在鐵捲門上，嘩啦嘩啦的，像有人在倒豆子。舊車還停在原位，駕駛座的椅背往後調過。
    { pov == "suyoung":
        副駕駛座上多了一條摺好的毯子，昨天還沒有。
    - else:
        我把收音機轉了一整圈，每一台都是沙沙聲。難怪孫完姐姐喜歡這裡，沒有人會跟她搶著講話。
    }
}
->->

=== look_back ===
# bg:back-rain # clear
廚房的後門外面有一小塊屋簷，剛好夠兩個人並肩坐。雨水從簷角滴下來，草地已經積了一層水。
門邊放著一個小碗，裡面有半碗乾飼料。原來這附近有流浪狗，而且有人比我更早發現。
->->

// ---------- 屋外 ----------
=== look_deck ===
{ day:
- 1:
    # bg:deck-dusk # clear
    推開客廳的落地窗，外面是一片木平台，踩上去還有白天曬過的溫度。草地、矮牆、海堤，再過去就全是海了。
    我沿著欄杆找了一圈，什麼都沒有。木板縫裡卡著一根白色的毛，是從我外套上掉的。
    才第一天，我已經想聽小太陽打呼了。
- else:
    # bg:deck-night # clear
    木平台上有五張摺疊椅，圍成半圈，小桌上還放著喝到一半的麥茶。天黑以後，浪聲聽起來比白天近很多。
    { pov == "suyoung":
        其中兩張椅子靠得特別近。離開之前，我把自己坐的那張也往裡面挪了一點。
    - else:
        我選了中間那張躺下來。今天的月亮好細，像剪下來的指甲！……不行，這個比喻不能寫進小說。
    }
}
->->

=== look_garden ===
# bg:garden-dusk # clear
院子在房子後面，一圈黑色的火山石矮牆圍著草地，牆外就是海堤。風很大，草全部倒向同一邊。
{ pov == "suyoung":
    最角落有一叢小花，其中一株的莖被踩彎了。我撿了根樹枝幫它撐著，可惜天色太暗，看不出撐得牢不牢。
    ~ gain("hyun", 0, 1)
- else:
    角落有一叢小花，粉紅的、黃的、白的！我踮著腳繞過去，一步都不敢踩。可是有一株已經斷了，不知道是誰。
}
->->

// ---------- 二樓與屋頂 ----------
=== look_lounge ===
{ day:
- 1:
    # bg:lounge-dusk # clear
    樓梯上來，正對面就是起居角：一排靠窗的長椅、塞滿舊書的矮櫃，牆邊停著五個行李箱。
    左手邊是三人房，右手邊是雙人房，兩扇門都還鎖著。
    { pov == "suyoung":
        矮櫃上有一本房客留言簿。最後一頁寫著：「這裡的雨很長，要記得帶一個想說話的人來。」
    - else:
        書櫃裡有三本我看過的小說！其中一本還夾著別人的書籤，剛好停在告白的前一頁。這個人也太會停了吧！
    }
- 2:
    # bg:lounge-night # clear
    起居角的燈是暖黃色的，照著長椅和矮櫃。窗外一片漆黑，要貼近玻璃，才看得見遠處漁船的燈。
    長椅的靠墊下面，壓著一張寫到一半的歌單。第三首被劃掉了，旁邊寫著「太明顯」。
    { pov == "suyoung":
        我把它原樣放回去，靠墊也擺回本來的角度。
    - else:
        什麼太明顯？對誰太明顯？我把歌名抄下來，今天晚上一定要去查！
    }
- else:
    # bg:lounge-rain # clear
    下雨的時候，起居角很像船艙，窗外只有灰白色的水。長椅被人往牆邊推，中間空出一大塊地板。
    { pov == "suyoung":
        木地板上有幾道淺淺的弧線，是鞋底轉圈留下來的。屋頂今天不能去，康琪大概一早就在這裡練過了。
    - else:
        地板上有好多圓圓的鞋印！我踩著它們轉了一圈，頭好暈，直接撞上書櫃。原來跳舞這麼難！
    }
}
->->

=== look_balcony ===
{ day:
- 2:
    # bg:balcony-night # clear
    兩間房共用同一條長陽台，從這頭走到那頭要二十幾步。欄杆摸起來涼涼的，沾著一層薄薄的鹽。
    { pov == "suyoung":
        我走到正中間停下來。站在這裡，不管哪一間房的鈴都響得到。發現自己在想這件事，我又往旁邊走了幾步。
    - else:
        我認真走了一遍，二十六步！小說裡的陽台都是用來告白的，這條這麼長，可以告白兩次！
    }
- else:
    # bg:balcony-rain # clear
    陽台的屋簷很深，雨只打得到最外面那排地磚。欄杆上晾著幾條毛巾，邊邊已經被風吹濕了。
    { pov == "suyoung":
        我把毛巾收進來，一條一條擰乾。遠遠的海面上，浪比昨天高了很多。
    - else:
        我把手伸出去接雨。好冰！海上有一艘船亮著燈，慢慢的，好像也在等雨停。
    }
}
->->

=== look_roof ===
# bg:roof-dusk # clear
樓梯走到底，推開鐵門就是屋頂！欄杆外面整片都是海，回頭是橘子園和村子的屋頂，水塔大得可以躲兩個人。
曬衣繩被風吹得一直彈。我繞著水塔找了一圈，沒有鑰匙，只有一隻海鷗。牠看起來也滿失望的。
->->

=== look_room ===
{ room_of(pov) == "room2":
    { day == 2:
        # bg:room2 # clear
    - else:
        # bg:room2-rain # clear
    }
- else:
    { day == 2:
        # bg:room3 # clear
    - else:
        # bg:room3-rain # clear
    }
}
{ pov == "suyoung":
    { day == 2:
        房間裡沒有人，只有床頭的檯燈亮著。我坐在自己的床邊滑小太陽的照片，滑到第十七張才想起時間。
        窗外有人在笑，隔著風聲，聽不出是誰。
    - else:
        下雨天，房間暗得像傍晚。窗邊的地板濕了一小塊，我拿毛巾塞住窗縫，順手把晾在椅背上的外套移遠一點。
    }
- else:
    { day == 2:
        房間沒有人！我掀開枕頭，確認那本東西還在，再放回去。過了三秒，又掀開來確認一次。
    - else:
        我趴在床上聽雨，枕頭好像有點高。我把手伸到底下摸了摸，那本劇本還在，捲得緊緊的。
    }
}
->->
