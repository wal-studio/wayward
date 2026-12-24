# 사용자 워크플로

ComfyUI에서 내보낸 워크플로 JSON(API 형식 권장)을 이 폴더에 넣습니다. 게임의 이미지 생성 설정에서 모델 유형 **Custom** 프리셋을 만들고 워크플로 칸에서 고르면 됩니다.

- 자동으로 자리를 못 찾으면 같은 이름의 `<이름>.map.json`(자리 표)을 이 폴더에 둡니다.
- 쓰는 법과 자리 표 형식: `../README.md` (AI에게 보여 주면 됩니다).
- 확인 (h_canvas 폴더에서): `python h_canvas.py --check workflows\custom\<이름>.json`
