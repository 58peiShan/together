// 《第十四夜》共用變數、數值函式與夜晚簡訊。
// 標籤：# day:N  # phase:文字  # bg:場景  # show:id 姿態  # group  # clear  # phone
// 說話行：「名字：內容」，行尾可加姿態標籤 #normal #happy #shy #hurt

VAR pov = "suyoung"
VAR day = 1

VAR h_hyun = 0
VAR h_kangki = 0
VAR h_wan = 0
VAR h_suyoung = 0
VAR h_lin = 0
VAR t_hyun = 0
VAR t_kangki = 0
VAR t_wan = 0
VAR t_suyoung = 0
VAR t_lin = 0

// o_X：X 對另一位嘉賓 p_X 的好感；g_X：今天玩家帶給 X 的心動
VAR o_hyun = 0
VAR g_hyun = 0
VAR o_kangki = 0
VAR g_kangki = 0
VAR o_wan = 0
VAR g_wan = 0
VAR o_suyoung = 0
VAR g_suyoung = 0
VAR o_lin = 0
VAR g_lin = 0
VAR p_hyun = "kangki"
VAR p_kangki = "hyun"
VAR p_wan = "suyoung"
VAR p_suyoung = "wan"
VAR p_lin = "wan"

VAR flirt = 0
VAR pop = 30
VAR date_with = ""
VAR last_msg = ""

=== function clamp(x, top) ===
{ x < 0:
    ~ return 0
}
{ x > top:
    ~ return top
}
~ return x

=== function gain(who, h, t) ===
{ who:
- "hyun":
    ~ h_hyun = clamp(h_hyun + h, 100)
    ~ t_hyun = clamp(t_hyun + t, 100)
    ~ g_hyun = g_hyun + h
- "kangki":
    ~ h_kangki = clamp(h_kangki + h, 100)
    ~ t_kangki = clamp(t_kangki + t, 100)
    ~ g_kangki = g_kangki + h
- "wan":
    ~ h_wan = clamp(h_wan + h, 100)
    ~ t_wan = clamp(t_wan + t, 100)
    ~ g_wan = g_wan + h
- "suyoung":
    ~ h_suyoung = clamp(h_suyoung + h, 100)
    ~ t_suyoung = clamp(t_suyoung + t, 100)
    ~ g_suyoung = g_suyoung + h
- "lin":
    ~ h_lin = clamp(h_lin + h, 100)
    ~ t_lin = clamp(t_lin + t, 100)
    ~ g_lin = g_lin + h
}

=== function setup(who) ===
~ pov = who
{ who:
- "hyun":
    ~ p_kangki = "wan"
- "kangki":
    ~ p_hyun = "suyoung"
- "wan":
    ~ p_suyoung = "kangki"
    ~ p_lin = "suyoung"
- "suyoung":
    ~ p_wan = "lin"
}

// X 的心鈴為玩家而響
=== function rings_me(who) ===
{ who == pov:
    ~ return false
}
{ who:
- "hyun":
    ~ return h_hyun >= 20 && h_hyun >= o_hyun
- "kangki":
    ~ return h_kangki >= 20 && h_kangki >= o_kangki
- "wan":
    ~ return h_wan >= 20 && h_wan >= o_wan
- "suyoung":
    ~ return h_suyoung >= 20 && h_suyoung >= o_suyoung
- "lin":
    ~ return h_lin >= 20 && h_lin >= o_lin
}
~ return false

// X 的心鈴為另一位嘉賓而響
=== function rings_other(who) ===
{ who == pov:
    ~ return false
}
{ who:
- "hyun":
    ~ return o_hyun >= 20 && o_hyun > h_hyun
- "kangki":
    ~ return o_kangki >= 20 && o_kangki > h_kangki
- "wan":
    ~ return o_wan >= 20 && o_wan > h_wan
- "suyoung":
    ~ return o_suyoung >= 20 && o_suyoung > h_suyoung
- "lin":
    ~ return o_lin >= 20 && o_lin > h_lin
}
~ return false

=== function bells() ===
~ temp n = 0
{ rings_me("hyun"):
    ~ n++
}
{ rings_me("kangki"):
    ~ n++
}
{ rings_me("wan"):
    ~ n++
}
{ rings_me("suyoung"):
    ~ n++
}
{ rings_me("lin"):
    ~ n++
}
~ return n

// 每晚：被冷落的人，心會往別處去
=== function drift() ===
~ o_hyun = clamp(o_hyun + step(g_hyun), 100)
~ g_hyun = 0
~ o_kangki = clamp(o_kangki + step(g_kangki), 100)
~ g_kangki = 0
~ o_wan = clamp(o_wan + step(g_wan), 100)
~ g_wan = 0
~ o_suyoung = clamp(o_suyoung + step(g_suyoung), 100)
~ g_suyoung = 0
~ o_lin = clamp(o_lin + step(g_lin), 100)
~ g_lin = 0
~ share_room()

=== function step(g) ===
{ g >= 3:
    ~ return 1
}
~ return 7

// 約會日：沒有和玩家約會的人
=== function apart(who) ===
~ date_with = who
{ who != "hyun":
    ~ o_hyun = clamp(o_hyun + away(p_hyun), 100)
}
{ who != "kangki":
    ~ o_kangki = clamp(o_kangki + away(p_kangki), 100)
}
{ who != "wan":
    ~ o_wan = clamp(o_wan + away(p_wan), 100)
}
{ who != "suyoung":
    ~ o_suyoung = clamp(o_suyoung + away(p_suyoung), 100)
}
{ who != "lin":
    ~ o_lin = clamp(o_lin + away(p_lin), 100)
}

=== function away(partner) ===
{ partner == date_with:
    ~ return 2
}
~ return 8

=== function crowd(n) ===
~ pop = clamp(pop + n, 100)

=== function send(who) ===
~ last_msg = who
~ gain(who, 1, 0)
{ date_with != "" && date_with != who:
    ~ flirt = clamp(flirt + 1, 10)
}

// ---------- 夜晚簡訊 ----------
=== night ===
~ to_rooms()
# phone # clear # phase:夜晚 # bg:night
十一點，大家各自回房。手機震了一下：「今晚，妳的心鈴為誰而響？請附上一則匿名簡訊。」
+ {pov != "hyun"} [裴現 #who:hyun]
    ~ send("hyun")
    { pov == "suyoung":
        { day:
        - 1: 我刪了三次，留下一句：「門口的花換過水了，我有看到。」
        - 2: 我寫：「今天風大，風衣有派上用場嗎？」
        - 3: 我寫：「今天的妳很吵，我很喜歡。」
        - else: 我寫：「明天七點，我也會醒著。」
        }
    - else:
        { day:
        - 1: 我打字超快：「妳笑起來好大聲！我想再聽一次！」
        - 2: 我寫：「姐姐幫我留的位子，我發現了喔。」
        - 3: 我寫：「妳有輸過。但是我會幫妳保密！」
        - else: 我寫：「明天的早餐，我可以坐妳旁邊嗎？」
        }
    }
+ {pov != "kangki"} [康琪 #who:kangki]
    ~ send("kangki")
    { pov == "suyoung":
        { day:
        - 1: 我寫：「行李很重，謝謝妳。妳的手還好嗎？」
        - 2: 我寫：「今天換妳先睡。碗我洗好了。」
        - 3: 我寫：「妳問了大家累不累，那妳呢？」
        - else: 我寫：「下次別說沒關係。說真的那句給我聽。」
        }
    - else:
        { day:
        - 1: 我寫：「妳走路有拍子耶！」
        - 2: 我寫：「今天最後一塊煎餅是我偷偷留給妳的。」
        - 3: 我寫：「妳跳舞的時候，我忘記要講話。」
        - else: 我寫：「明天不要照顧大家，跟我去玩！」
        }
    }
+ {pov != "wan"} [孫完 #who:wan]
    ~ send("wan")
    { pov == "suyoung":
        { day:
        - 1: 我寫：「妳問了大家很多問題，明天換我問妳。」
        - 2: 我寫：「沒有人說話的時候，妳也不用急著接。」
        - 3: 我寫：「雨聲很適合妳。安靜的那個妳。」
        - else: 我寫：「如果今天又睡不著，可以來找我說話。」
        }
    - else:
        { day:
        - 1: 我寫：「妳剛剛偷笑，我看到了。」
        - 2: 我寫：「鬥嘴我輸一次，明天要贏回來！」
        - 3: 我寫：「妳不講話的時候，比較像妳。」
        - else: 我寫：「幫明天選一首歌吧。要好聽的！」
        }
    }
+ {pov != "suyoung"} [秀英 #who:suyoung]
    ~ send("suyoung")
    { day:
    - 1: 我寫：「妳外套上有狗毛！牠叫什麼名字？」
    - 2: 我寫：「妳今天講小狗的時候，眼睛超亮。」
    - 3: 我寫：「剛剛那句話，妳還沒說完對不對？」
    - else: 我寫：「我等妳講完。等多久都可以。」
    }
+ {pov != "lin"} [琳 #who:lin]
    ~ send("lin")
    { day:
    - 1: 我寫：「妳一笑，客廳就變小了，大家都坐得好近。」
    - 2: 我寫：「早點睡，小說明天還在。」
    - 3: 我寫：「妳今天有一下子沒有笑。我看見了。」
    - else: 我寫：「妳的小說可以借我嗎？我想知道後來怎麼了。」
    }
- {送出以後，螢幕慢慢暗下去，映出我自己的臉。|按下送出。我把手機放到枕頭旁邊，又拿起來看了一次。|送出去了。這次我沒有重讀，怕自己會想收回來。|送出。窗外的浪聲一陣一陣，蓋過了我的心跳。}
~ drift()
-> inbox ->
~ map_on = false
->->

=== inbox ===
~ temp n = 0
~ temp need = day * 4
~ temp gone = 0
{ pov != "hyun":
    { h_hyun >= o_hyun:
        { h_hyun >= need:
            ~ n++
        }
    - else:
        ~ gone++
    }
}
{ pov != "kangki":
    { h_kangki >= o_kangki:
        { h_kangki >= need:
            ~ n++
        }
    - else:
        ~ gone++
    }
}
{ pov != "wan":
    { h_wan >= o_wan:
        { h_wan >= need:
            ~ n++
        }
    - else:
        ~ gone++
    }
}
{ pov != "suyoung":
    { h_suyoung >= o_suyoung:
        { h_suyoung >= need:
            ~ n++
        }
    - else:
        ~ gone++
    }
}
{ pov != "lin":
    { h_lin >= o_lin:
        { h_lin >= need:
            ~ n++
        }
    - else:
        ~ gone++
    }
}
{ n == 0:
    # phone
    我等到十二點，手機才又亮了一下。「今晚沒有收到簡訊。」
    { gone > 0:
        不知道是走廊的哪一頭，別人的手機響了{ gone > 1:好幾聲|一聲}。
    }
    ->->
}
# phone
十二點整，手機亮了。「妳收到 {n} 則簡訊。」
{ pov != "hyun" && h_hyun >= need && h_hyun >= o_hyun:
    # phone
    { day:
    - 1: 「行李箱輪子卡了石頭。我清掉了。」
    - 2: 「明天有雨。鞋子收進來。」
    - 3: 「剛才的事，請忘掉。……不用全部忘掉。」
    - else: 「今天，我沒有不高興。」
    }
}
{ pov != "kangki" && h_kangki >= need && h_kangki >= o_kangki:
    # phone
    { day:
    - 1: 「第一天很累吧？肩膀記得轉一轉。」
    - 2: 「今天有人叫我坐下。我一直想到現在。」
    - 3: 「雨停之後，要不要一起走走？只有我們。」
    - else: 「本來想寫沒關係。改成：我有一點想妳。」
    }
}
{ pov != "wan" && h_wan >= need && h_wan >= o_wan:
    # phone
    { day:
    - 1: 「今晚的點歌時間：一首還沒決定的歌，送給妳。」
    - 2: 「平常這時候都是我在說晚安。今天想聽別人說。」
    - 3: 「剛剛那句玩笑，有一半不是玩笑。」
    - else: 「這則寫了二十分鐘。別告訴別人。」
    }
}
{ pov != "suyoung" && h_suyoung >= need && h_suyoung >= o_suyoung:
    # phone
    { day:
    - 1: 「妳跟大家都處得很好。那妳自己呢，有沒有想家？」
    - 2: 「我寫了很長一段，又刪掉了。晚安。」
    - 3: 「旁邊的位子，明天也是空的。」
    - else: 「傳一張小太陽給妳。牠今天也很乖。」
    }
}
{ pov != "lin" && h_lin >= need && h_lin >= o_lin:
    # phone
    { day:
    - 1: 「第一天就在意一個人，這是第一章的進度吧？」
    - 2: 「我睡不著！都是妳害的！」
    - 3: 「如果這是小說，現在應該要停電。」
    - else: 「我喜歡今天。我喜歡今天的妳。就這樣！」
    }
}
{ gone > 0:
    走廊那頭，別人的手機也響了。今晚不是每個人都寫給我。
}
->->

// ---------- 心鈴 ----------
// 獨處開始：若昨晚選了她，她的手機會響
=== meet(who) ===
{ last_msg != who:
    ->->
}
{ who:
- "hyun":
    「叮。」裴現的手機亮了：十公尺內，有 1 人喜歡妳。她看看手機，又看看四周，這裡只有我們兩個。 # show:hyun shy
    裴現：{「……可能是壞了。」|「……今天也壞了。」|「好。我知道沒有壞。」|「今天，我是先看手機才出來的。」|「我把鈴聲調大了。不是為了別人。」|「……再走近一點。它會響久一點。」} #shy
- "kangki":
    「叮。」康琪的手機響了。她先回頭，確認後面沒有別人。 # show:kangki shy
    康琪：{「咦，是我的？真的是我的？」|「我還以為昨天是按錯了。」|「……我可以把它截圖嗎？」|「今天我有先想，會不會是妳。」|「我不說謝謝了喔。我說，我很高興。」|「再讓它響一下，先不要按掉。」} #shy
- "wan":
    「叮。」孫完的手機響了。她本來有話要說，被這一聲打斷，就忘了接下去。 # show:wan shy
    孫完：{「插播一則……算了。我聽見了。」|「連續兩天，收聽率很穩定。」|「這聲我想聽久一點。別說話。」|「我以前覺得鈴聲都是罐頭音效。」|「我練習了一個好笑的反應。算了，不用了。」|「妳再不來，我就要自己配音了。」} #shy
- "suyoung":
    「叮。」秀英的手機響了。她把螢幕按在胸口，像怕它自己跑掉。 # show:suyoung shy
    秀英：{「這附近……好像只有我們耶。」|「我昨天就想問了。結果又沒有問。」|「嗯。我聽到了，這次不裝傻。」|「它一響，我就知道妳到門口了。」|「我把以前的通知都留著，一則都沒有刪。」|「我現在不會嚇到了。只是還是會緊張。」} #shy
- "lin":
    「叮！」琳的手機響了。她整個人跳起來，然後慢慢轉過頭看我。 # show:lin shy
    琳：{「命運的鈴聲！……等一下，是妳嗎？」|「又是妳！我就知道！我其實不知道！」|「我現在不敢跳了。心臟已經在跳了。」|「我剛剛有祈禱！真的有用耶！」|「今天可以不要按掉嗎？我想聽到它自己停。」|「每次響，我都覺得是第一章。」} #shy
}
->->

// 獨處結束：若她的心鈴給了玩家，玩家的手機會響
=== chime(who) ===
{ not rings_me(who):
    ->->
}
{ who:
- "hyun":
    「叮。」這次是我的手機。十公尺內，有 1 人喜歡妳。 # show:hyun shy
    裴現：{「……風聲。」|「不用看我。看手機就好。」|「看我也可以。」|「嗯。是我。」} #shy
- "kangki":
    「叮。」我的手機響了。康琪的手已經伸過來，想摀住喇叭，又縮回去。 # show:kangki shy
    康琪：{「啊，被聽到了。」|「沒關係……不對，我想讓妳聽到。」|「今天換我的響了，好公平。」|「我有點希望它再大聲一點。」} #shy
- "wan":
    「叮。」我的手機響了。孫完把頭轉到另一邊，假裝在看風景。 # show:wan shy
    孫完：{「這段會剪掉吧？應該會吧。」|「我練習過很多開場白。沒練習過這個。」|「我沒有要說什麼。它已經說了。」|「本台今天的節目，到這裡就很好了。」} #shy
- "suyoung":
    「叮。」我的手機響了。秀英正要開口，被鈴聲搶先了一步。 # show:suyoung shy
    秀英：{「……它講得比我快。」|「先讓它說。我的那份，再等我一下。」|「它說的是對的。」|「下次我想比它快。」} #shy
- "lin":
    「叮！」我的手機響了。琳舉起雙手，像被當場逮捕。 # show:lin shy
    琳：{「對！是我！我不逃！」|「它響得太小聲了，我可以再喊一次嗎？」|「它說得好短喔！我可以說很長！」|「妳不要看手機，看我！」} #shy
}
->->

// 眾人都在時的心鈴
=== crowd_bell ===
{ bells() == 0:
    我的手機很安靜。我把音量鍵按到最大，確認它沒有壞。
- else:
    「叮。」我的手機亮了：十公尺內，有 {bells()} 人喜歡妳。我抬起頭，每個人都剛好在看別的地方。
}
{ rings_other("hyun") && rings_other("kangki"):
    另外兩支手機幾乎同時響起。裴現和康琪各自低頭，誰也沒有先說話。 # show:hyun shy
}
{ pov == "suyoung" && rings_other("wan") && rings_other("lin"):
    孫完和琳的手機也響了，一前一後。琳瞪大眼睛，孫完居然沒有開玩笑。 # show:lin shy
}
{ pov != "suyoung" && pov != "wan" && rings_other("wan") && rings_other("suyoung"):
    孫完和秀英的手機也響了，一前一後。兩個最會圓場的人，一起忘了詞。 # show:wan shy
}
->->
