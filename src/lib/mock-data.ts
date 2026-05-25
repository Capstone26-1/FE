import type { SearchResult, FavoriteRoute, RecentSearch } from './types';

const MOCK_ROUTES: Record<string, Record<string, SearchResult>> = {
  '강남': {
    '수원': {
      from: '강남', to: '수원',
      searchTime: '',
      routes: [
        {
          id: 'r1',
          departureTime: '23:47', arrivalTime: '00:38',
          duration: 51, transfers: 1, transferStation: '선릉',
          isRecommended: true, urgency: 'normal',
          segments: [
            { line: '2호선', from: '강남', to: '선릉', stops: 2, departureTime: '23:47', color: 'green' },
            { line: '수인분당선', from: '선릉', to: '수원', stops: 12, departureTime: '23:58', color: 'orange' },
          ],
        },
        {
          id: 'r2',
          departureTime: '00:10', arrivalTime: '01:12',
          duration: 62, transfers: 1, transferStation: '서울역',
          urgency: 'warning',
          segments: [
            { line: '2호선', from: '강남', to: '서울역', stops: 5, departureTime: '00:10', color: 'green' },
            { line: '1호선', from: '서울역', to: '수원', stops: 15, departureTime: '00:25', color: 'blue' },
          ],
        },
      ],
    },
    '인천': {
      from: '강남', to: '인천',
      searchTime: '',
      routes: [
        {
          id: 'r1',
          departureTime: '23:52', arrivalTime: '00:45',
          duration: 53, transfers: 1, transferStation: '홍대입구',
          isRecommended: true, urgency: 'normal',
          segments: [
            { line: '2호선', from: '강남', to: '홍대입구', stops: 7, departureTime: '23:52', color: 'green' },
            { line: '공항철도', from: '홍대입구', to: '인천', stops: 8, departureTime: '00:05', color: 'blue' },
          ],
        },
      ],
    },
  },
  '홍대입구': {
    '인천': {
      from: '홍대입구', to: '인천',
      searchTime: '',
      routes: [
        {
          id: 'r1',
          departureTime: '00:10', arrivalTime: '00:55',
          duration: 45, transfers: 0,
          isRecommended: true, urgency: 'warning',
          segments: [
            { line: '공항철도 직통', from: '홍대입구', to: '인천공항T2', stops: 8, departureTime: '00:10', color: 'blue' },
          ],
        },
      ],
    },
  },
  '서울역': {
    '천안': {
      from: '서울역', to: '천안',
      searchTime: '',
      routes: [
        {
          id: 'r1',
          departureTime: '23:20', arrivalTime: '00:32',
          duration: 72, transfers: 0,
          isRecommended: true, urgency: 'warning',
          segments: [
            { line: '1호선', from: '서울역', to: '천안', stops: 18, departureTime: '23:20', color: 'blue' },
          ],
        },
      ],
    },
  },
};

export function searchLastTrain(from: string, to: string): SearchResult | null {
  const result = MOCK_ROUTES[from]?.[to];
  if (!result) return null;
  return { ...result, searchTime: getCurrentTime() };
}

export function searchLastTrainFuzzy(from: string, to: string): SearchResult | null {
  const fromKey = Object.keys(MOCK_ROUTES).find(k =>
    k.includes(from) || from.includes(k)
  );
  if (!fromKey) return generateMockResult(from, to);

  const toKey = Object.keys(MOCK_ROUTES[fromKey]).find(k =>
    k.includes(to) || to.includes(k)
  );
  if (!toKey) return generateMockResult(from, to);

  return searchLastTrain(fromKey, toKey);
}

function generateMockResult(from: string, to: string): SearchResult {
  return {
    from, to,
    searchTime: getCurrentTime(),
    routes: [
      {
        id: 'gen1',
        departureTime: '23:35', arrivalTime: '00:20',
        duration: 45, transfers: 1, transferStation: '서울역',
        isRecommended: true, urgency: 'normal',
        segments: [
          { line: '지하철', from, to: '서울역', stops: 5, departureTime: '23:35', color: 'blue' },
          { line: '지하철', from: '서울역', to, stops: 8, departureTime: '23:50', color: 'green' },
        ],
      },
    ],
  };
}

function getCurrentTime() {
  return new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', hour12: false });
}

export const FAVORITE_ROUTES: FavoriteRoute[] = [
  { id: 'f1', from: '강남', to: '수원', lines: ['2호선', '수인분당선'], lastTrainTime: '23:47', icon: 'home' },
  { id: 'f2', from: '홍대입구', to: '인천', lines: ['공항철도 직통'], lastTrainTime: '00:10', icon: 'building' },
  { id: 'f3', from: '서울역', to: '천안', lines: ['1호선'], lastTrainTime: '23:20', icon: 'star' },
];

export const RECENT_SEARCHES: RecentSearch[] = [
  { from: '강남', to: '수원', searchedAt: '어제 23:02', lastTrainTime: '23:47' },
  { from: '홍대입구', to: '인천', searchedAt: '3일 전 22:50', lastTrainTime: '00:10' },
];

export const POPULAR_STATIONS = [
  '강남', '서울역', '홍대입구', '신촌', '이태원', '잠실', '건대입구',
  '여의도', '판교', '수원', '인천', '천안', '부산', '대전',
];
