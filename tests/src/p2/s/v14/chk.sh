#!/bin/bash
# chk.sh rp 모드 판수 씨앗 | fz 방식 모드 판수 씨앗 | g3 씨앗 판수 : 실패가 하나라도 있으면 1
cd "$(dirname "$0")"; export LC_ALL=C.UTF-8 BASE=V14
case $1 in
 rp) cd r; o=$(node rp.js V14 $2 $3 $4); echo "$o"; [[ "$o" == *"판 {}" ]];;
 fz) cd r; o=$(NOFUSE=1 SWAP=1 MORE=V14 VS=V14 SHOW=2 node fzn.js $2 $3 $4 $5); echo "$o" | cut -c1-900; echo "$o" | grep -q "V14 {}" && echo "$o" | grep -qE '^== .* [4-9][0-9]{2}판 ';;   # 건너뛴 판이 많으면 본 것이 없다. 700판에서 480~570이 바르다
 g3) cd b; o=$(node g3.js $2 $3 | cut -c1-900); echo "$o"; ! echo "$o" | tail -1 | grep -oP '"[^"]+":' | grep -vq '^"[.판]';;
 inv) cd a; o=$(node inv.js $2 | cut -c1-600); echo "$o"; ! echo "$o" | tail -1 | grep -q V14;;
esac
