"""네이버 금융 등 공개 시세(FinanceDataReader)로 게임용 차트 데이터(data.js)를 만든다."""
import json, time
import FinanceDataReader as fdr

START = '2021-01-01'
THEMES = {
    '반도체': {'005930':'삼성전자','000660':'SK하이닉스','042700':'한미반도체','000990':'DB하이텍','058470':'리노공업'},
    '희토류': {'000910':'유니온','047400':'유니온머티리얼','222420':'쎄노텍','011230':'삼화전자','075970':'동국알앤에스'},
    '화장품': {'090430':'아모레퍼시픽','051900':'LG생활건강','192820':'코스맥스','161890':'한국콜마','237880':'클리오'},
    '바이오': {'207940':'삼성바이오로직스','068270':'셀트리온','000100':'유한양행','128940':'한미약품','196170':'알테오젠'},
    '조선': {'009540':'HD한국조선해양','329180':'HD현대중공업','010140':'삼성중공업','042660':'한화오션'},
    '방산': {'012450':'한화에어로스페이스','079550':'LIG넥스원','064350':'현대로템','047810':'한국항공우주','103140':'풍산'},
    '2차전지': {'373220':'LG에너지솔루션','006400':'삼성SDI','247540':'에코프로비엠','003670':'포스코퓨처엠','066970':'엘앤에프'},
}
INDEXES = {'코스피 지수': ['KS11', 'NAVER:KOSPI', 'YAHOO:^KS11'], '코스닥 지수': ['KQ11', 'NAVER:KOSDAQ', 'YAHOO:^KQ11']}

def fetch(symbols):
    for s in symbols:
        for _ in range(3):
            try:
                df = fdr.DataReader(s, START).dropna(subset=['Close'])
                if len(df) > 200:
                    print('ok', s, len(df), df.index[0].date(), df.index[-1].date())
                    return df
            except Exception as e:
                print('fail', s, e)
            time.sleep(1)
    raise SystemExit(f'데이터를 받지 못했어요: {symbols}')

def ratios(df):
    """날짜 -> 전일 종가 대비 (시, 고, 저, 종)"""
    out, prev = {}, None
    for date, r in df.iterrows():
        c = float(r['Close'])
        if prev:
            o, h, l = (float(r[k]) for k in ('Open', 'High', 'Low'))
            if not (o > 0 and h > 0 and l > 0):   # 거래정지일
                o = h = l = c
            q = [o/prev, h/prev, l/prev, c/prev]
            if all(0.65 < x < 1.35 for x in q):   # 감자/분할 등 비정상 값 제외
                out[int(date.strftime('%Y%m%d'))] = q
        prev = c
    return out

def build(name, series, stocks):
    level, days, k = 100.0, sorted(set().union(*series)), []
    for d in days:
        rows = [s[d] for s in series if d in s]
        q = [sum(x)/len(x) for x in zip(*rows)]
        k.append([round(level*v, 2) for v in q])
        level *= q[3]
    return {'name': name, 'stocks': stocks, 'd': days, 'k': k}

charts = [build(n, [ratios(fetch(s))], []) for n, s in INDEXES.items()]
for name, stocks in THEMES.items():
    charts.append(build(name, [ratios(fetch([code, 'NAVER:' + code])) for code in stocks], list(stocks.values())))

with open('data.js', 'w', encoding='utf-8') as f:
    f.write('window.CHARTS=' + json.dumps(charts, ensure_ascii=False, separators=(',', ':')) + ';\n')

report = [f"{c['name']}: {len(c['d'])}일 {c['d'][0]}~{c['d'][-1]} 누적 {c['k'][-1][3]-100:+.1f}% {','.join(c['stocks'])}" for c in charts]
try:
    names = fdr.StockListing('KRX-DESC').set_index('Code')['Name'].to_dict()
    for stocks in THEMES.values():
        report += [f'이름 확인: {c} 목록={n} 실제={names.get(c)}' for c, n in stocks.items() if names.get(c) != n]
except Exception as e:
    report.append(f'종목명 확인 실패: {e}')
open('tools/report.txt', 'w', encoding='utf-8').write('\n'.join(report) + '\n')
