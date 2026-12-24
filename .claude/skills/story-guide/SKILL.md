---
name: story-guide
description: 《第十四夜》劇情寫作指南。撰寫或修改 story/ 底下的劇情、對白、選項、簡訊、約會或結局時使用。
---

# 《第十四夜》寫作指南

`references/` 取自 [chinese-novelist-skill](https://github.com/PenglongHuang/chinese-novelist-skill)（MIT，commit 2d37dee）。只收錄寫作指南，不含原本的問答流程、腳本與背景伺服器；參考檔中提到的「寫作計劃 JSON、章節摘要、字數下限」在本專案一律不適用。

## 優先順序

1. `docs/characters.md`：角色設定
2. `docs/game-plan.md`：流程、數值、結局
3. 本檔與 `references/`

互相衝突時，以前面的為準。

## 每次寫劇情

1. 先讀 `docs/characters.md`，確認出場者的說話方式、吃這套、地雷與目前已公開的資訊。伏筆與每日安排見 `docs/story-outline.md`。
2. 需要技巧時再讀對應參考檔：對白 `dialogue-writing.md`、人物 `character-building.md`、每日結尾 `hook-techniques.md`、節奏與潤稿 `chapter-guide.md`、大段落安排 `plot-structures.md`。
3. 寫完後依下方清單潤稿，再執行 `npm test`。

## 遊戲版規則

- 繁體中文、台灣用語、「」引號。參考檔的簡體範例只看技巧，不沿用用語。
- 每到一個新地方，先用一兩段寫空間、光線、聲音或氣味，再讓人物開口；空間配置以 `docs/floor-plan.svg` 為準。
- 句子要完整、像平常說話，不為了俏皮把句子切碎，也不連續堆比喻。
- 每天開頭設 `~ map_on = true`；人物換地方時同步更新 `places()`、`put()` 或 `all_at()`，地圖才會正確。寫法見 `story/01-explore.ink`。
- 已發布的段落只能改句子的文字，不能增刪句子或選項，否則舊存檔會壞；見 `docs/game-plan.md`「存檔相容」。
- 第一人稱現在的感受，用動作與對白表現；動作已經說明的情緒，不再補一句心理總結。
- 手機一次只顯示一段：每段約 15–70 字，一段只做一件事。
- 每 6–12 段出現一次選項；選項要改變對方的反應，不能只是換句話說。
- 每天要有一個關係上的變化，並以一個具體畫面或問題收尾；相鄰兩天不用同一種鉤子。
- 不靠巧合誤會、突然變蠢或危機驚嚇來製造張力。
- 少用「彷彿、宛如、不禁、這一刻」，避免「不是 A，而是 B」的連用與章末格言。
- 遮住說話者名字，仍要能從語氣認出是誰。
