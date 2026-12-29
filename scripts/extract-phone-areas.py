"""総務省「電気通信番号指定状況」の固定電話の Excel から、番号の区切りの対応表を取り出す。

使い方（xlrd が要る。Excel は古い .xls 形式）:
  python3 -m venv <作業用フォルダ>/venv && <作業用フォルダ>/venv/bin/pip install xlrd
  <作業用フォルダ>/venv/bin/python scripts/extract-phone-areas.py <Excel 9 個を置いたフォルダ>

Excel は次のページの「固定電話の電話番号」にある（1〜9 から始まる市外局番の 9 個）。
https://www.soumu.go.jp/main_sosiki/joho_tsusin/top/tel_number/number_shitei.html

出力: scripts/data/phone-areas.txt（続けて pnpm gen:phone を実行する）
"""

import re
import sys
from pathlib import Path

import xlrd

OUT = Path(__file__).parent / 'data' / 'phone-areas.txt'
COLUMNS = ['番号', '市外局番', '市内局番']


def main(folder: str) -> None:
    files = sorted(Path(folder).glob('*.xls'))
    areas: dict[str, str] = {}
    dates: list[str] = []
    leading: set[str] = set()
    for file in files:
        sheet = xlrd.open_workbook(str(file)).sheet_by_index(0)
        date = re.search(r'令和.+現在', ''.join(map(str, sheet.row_values(0))))
        if date is None or sheet.row_values(1)[1:4] != COLUMNS:
            sys.exit(f'{file.name}: 表の形が違う')
        first = {str(sheet.cell_value(r, 1))[1] for r in range(2, sheet.nrows)}
        if len(first) != 1:
            sys.exit(f'{file.name}: 先頭の数字がそろっていない: {sorted(first)}')
        leading |= first
        dates.append(f'# 0{min(first)}: {file.name}（{date.group(0)}）')
        for r in range(2, sheet.nrows):
            number, area, local = (str(v).strip() for v in sheet.row_values(r)[1:4])
            if not re.fullmatch(r'0[1-9][0-9]{4}', number) or area + local != number:
                sys.exit(f'{file.name} {r + 1} 行目: 番号と局番が合わない: {number} {area} {local}')
            if areas.setdefault(number, area) != area:
                sys.exit(f'{number}: 区切りが 2 つある: {areas[number]} {area}')
    if len(files) != 9 or leading != set('123456789'):
        sys.exit(f'1〜9 から始まる市外局番の 9 個がそろっていない: {len(files)} 個 {sorted(leading)}')

    lines = [
        '# 固定電話の番号の先頭 6 桁（0 を含む）と市外局番の対応。続いた番号は「最初-最後」でまとめた',
        '# 出典: 総務省「電気通信番号指定状況」（scripts/extract-phone-areas.py で加工）',
        '# https://www.soumu.go.jp/main_sosiki/joho_tsusin/top/tel_number/number_shitei.html',
        *dates,
    ]
    numbers = sorted(areas)
    start = 0
    for i, number in enumerate(numbers):
        following = numbers[i + 1] if i + 1 < len(numbers) else None
        if following and int(following) == int(number) + 1 and areas[following] == areas[number]:
            continue
        lines.append(f'{numbers[start]}-{number}\t{areas[number]}')
        start = i + 1
    OUT.write_text('\n'.join(lines) + '\n', encoding='utf-8')
    print(f'先頭 6 桁 {len(areas)} 通り、市外局番 {len(set(areas.values()))} 個')


if __name__ == '__main__':
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])
