# 한국사 사건 & 연도 맞추기 프로그램

성유경 T 한국사 기말고사 범위의 사건 연표와 사료를 학습하고 문제로 복습하는 정적 웹사이트입니다. HTML, CSS, Vanilla JavaScript만 사용하며 GitHub Pages에 그대로 배포할 수 있습니다.

## 실행 방법

로컬에서 확인할 때는 프로젝트 폴더를 정적 서버로 열면 됩니다.

```bash
python -m http.server 8000
```

브라우저에서 `http://localhost:8000`으로 접속합니다. JSON 파일을 `fetch()`로 불러오기 때문에 파일을 직접 더블클릭하는 방식보다 정적 서버 실행을 권장합니다.

## GitHub 업로드 방법

1. `history-year-quiz` 폴더 전체를 GitHub 저장소에 올립니다.
2. `index.html`, `styles/`, `src/`, `data/` 폴더가 저장소 루트에 있도록 배치합니다.
3. 원본 PDF는 배포 저장소에 넣지 않습니다.

## GitHub Pages 배포 방법

1. GitHub 저장소의 `Settings`로 이동합니다.
2. `Pages` 메뉴에서 배포 소스를 `Deploy from a branch`로 선택합니다.
3. 브랜치는 `main`, 폴더는 `/root`를 선택합니다.
4. 저장 후 표시되는 GitHub Pages 주소로 접속합니다.

## 데이터 수정 방법

- 사건 연표 데이터는 `data/seongyugyeong-events.json`의 `events` 배열을 사용합니다.
- 사료 문제 데이터는 `data/seongyugyeong-sources.json`의 `sources` 배열을 사용합니다.
- 두 파일 모두 UTF-8 인코딩을 유지해야 합니다.
- 성유경 T 외의 교사 데이터는 같은 구조의 검증 JSON이 준비된 뒤 추가해야 합니다.

## 데이터 주의사항

이 프로그램은 교과서에 직접 제시된 사건·연도 데이터만 사용합니다. 
새로운 사건이나 연도를 추가할 때에는 반드시 교과서 범위 안에 해당 연도가 직접 제시되어 있는지 확인해야 합니다.

외부 지식으로 사건, 날짜, 월, 일, 별칭, 사료 내용을 보충하지 않습니다. `dateDisplay`에 들어 있는 범위, 상대 시기, 월·일 표현도 임의로 바꾸지 않습니다.

## 파일 역할

- `index.html`: GitHub Pages 진입 파일
- `styles/main.css`: 전체 화면, 메뉴, 표, 문제 풀이 UI 스타일
- `data/seongyugyeong-events.json`: 성유경 T 사건 연표 120개 항목
- `data/seongyugyeong-sources.json`: 성유경 T 사료 36개 항목
- `src/app.js`: 앱 시작, 라우팅, 상태 연결
- `src/data-loader.js`: JSON 로딩과 데이터 검증
- `src/storage.js`: 기기 설정, 중복 방지, 오답, 풀이 기록 저장
- `src/components/`: 상단 메뉴, 기기 선택 표지, 학습 표, 결과 패널
- `src/pages/`: 홈, 학습, 문제 설정, 문제 풀이, 결과, 게임, 도움말 페이지
- `src/quiz/`: 문제 생성, 중복 필터, 채점, 사료 유사도 계산
