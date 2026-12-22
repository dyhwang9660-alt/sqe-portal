# 동욱용 포털 작업 규칙

답변과 화면 글은 한글로 쓴다. 화면 글은 "~해요" 말투로 짧게 쓴다.

## 움직임(애니메이션)은 항상 들어간다

새 화면·항목·단추를 만들 때 움직임이 빠지면 안 된다. 모든 화면(`SQE_portal.html`, `pages/audit.html`, `pages/rm_issue_v2.html`, `pages/kpi.html`)에 있는 `MO`의 '자동 움직임'(`MO.auto`)이 새로 생긴 것, 자리가 바뀐 것, 고른 표시, 색, 큰 숫자, 막대를 알아서 움직인다. 평범한 HTML로 만들면 따로 할 일은 없고, 아래만 지킨다.

- 목록의 줄에는 줄마다 다른 `data-*`, `id`, `href` 중 하나를 붙인다. 마땅한 것이 없으면 `data-mk="고유값"`. 순번은 쓰지 않는다. 그래야 순서가 바뀔 때 옮겨 가는 것으로 보인다.
- 고른 것은 `.on` 클래스로 표시한다. 검은 알약이 미끄러지게 하려면 배경을 `.on::before{position:absolute;inset:0;z-index:-1}`로 그린다.
- 막대는 높이 24px 이하 칸 안에 `style="width:NN%"`인 빈 요소로 만든다.
- 새 HTML 파일을 만들면 `MO` 코드를 그대로 옮기고 시작할 때 `MO.auto({ own: '#modal-root, #drawer-root' })`를 부른다. `own`은 스스로 여닫는 움직임이 있는 칸이다.
- 움직이면 안 되는 곳에만 `data-mo="off"`를 붙인다.
- `MO` 코드는 모든 화면 파일이 글자 하나까지 같아야 한다. 고치면 모든 파일을 함께 고친다.
- '움직임 줄이기' 설정(`prefers-reduced-motion`)에서는 아무것도 움직이지 않아야 한다.

만든 뒤에는 브라우저에서 눌러 보고 `document.getAnimations()`에 새 요소가 잡히는지 확인한다.

## 엑셀은 규격 검사까지 한다

LibreOffice에서 열려도 실제 엑셀에서는 '복구' 경고가 뜨고 시트가 빌 수 있다. 엑셀 출력을 고치면 모든 시트를 규격(ECMA-376 `sml.xsd` 또는 Open XML SDK의 `OpenXmlValidator`)으로 검사한다.

- 저장은 `AUExport.save`를 거친다. ExcelJS가 규격과 다르게 적는 곳을 `strict()`가 바로잡는다.
- 드롭다운은 칸마다 걸지 말고 `ws.dataValidations.add('E5:E66', …)`처럼 범위로 건다.
