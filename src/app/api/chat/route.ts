import Anthropic from '@anthropic-ai/sdk';
import { NextRequest, NextResponse } from 'next/server';
import { searchLastTrainFuzzy, FAVORITE_ROUTES, POPULAR_STATIONS } from '@/lib/mock-data';

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// MCP-compatible tool definitions
const MCP_TOOLS: Anthropic.Tool[] = [
  {
    name: 'search_last_train',
    description: '두 역 사이의 막차 정보를 검색합니다. 출발역과 도착역을 입력하면 막차 시간, 소요 시간, 환승 정보를 반환합니다.',
    input_schema: {
      type: 'object' as const,
      properties: {
        from: { type: 'string', description: '출발역 이름 (예: 강남, 홍대입구, 서울역)' },
        to: { type: 'string', description: '도착역 이름 (예: 수원, 인천, 천안)' },
      },
      required: ['from', 'to'],
    },
  },
  {
    name: 'get_station_list',
    description: '주요 지하철역 목록을 반환합니다. 역 이름 검색에 활용합니다.',
    input_schema: {
      type: 'object' as const,
      properties: {
        query: { type: 'string', description: '검색할 역 이름 (비워두면 전체 목록)' },
      },
    },
  },
  {
    name: 'get_favorites',
    description: '사용자가 즐겨찾기에 저장한 경로 목록을 반환합니다.',
    input_schema: {
      type: 'object' as const,
      properties: {},
    },
  },
  {
    name: 'get_current_time',
    description: '현재 시각을 반환합니다. 막차까지 남은 시간을 계산할 때 사용합니다.',
    input_schema: {
      type: 'object' as const,
      properties: {},
    },
  },
];

function executeTool(name: string, input: Record<string, string>): string {
  if (name === 'search_last_train') {
    const { from, to } = input;
    const result = searchLastTrainFuzzy(from, to);
    if (!result) {
      return JSON.stringify({ error: `${from}에서 ${to}로 가는 막차 정보를 찾을 수 없습니다.` });
    }
    const best = result.routes[0];
    return JSON.stringify({
      from: result.from,
      to: result.to,
      lastTrainDeparture: best.departureTime,
      arrival: best.arrivalTime,
      duration: best.duration,
      transfers: best.transfers,
      transferStation: best.transferStation,
      lines: best.segments.map(s => s.line).join(' → '),
      allRoutes: result.routes.map(r => ({
        departure: r.departureTime,
        arrival: r.arrivalTime,
        duration: r.duration,
        isRecommended: r.isRecommended,
      })),
    });
  }

  if (name === 'get_station_list') {
    const { query } = input;
    const stations = query
      ? POPULAR_STATIONS.filter(s => s.includes(query))
      : POPULAR_STATIONS;
    return JSON.stringify({ stations });
  }

  if (name === 'get_favorites') {
    return JSON.stringify({
      favorites: FAVORITE_ROUTES.map(f => ({
        route: `${f.from} → ${f.to}`,
        lines: f.lines.join(', '),
        lastTrain: f.lastTrainTime,
      })),
    });
  }

  if (name === 'get_current_time') {
    const now = new Date();
    return JSON.stringify({
      time: now.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', hour12: false }),
      date: now.toLocaleDateString('ko-KR'),
    });
  }

  return JSON.stringify({ error: 'Unknown tool' });
}

export async function POST(req: NextRequest) {
  try {
    const { messages } = await req.json() as { messages: Anthropic.MessageParam[] };

    if (!process.env.ANTHROPIC_API_KEY) {
      return NextResponse.json(
        { error: 'ANTHROPIC_API_KEY가 설정되지 않았습니다. .env.local 파일을 확인해주세요.' },
        { status: 500 }
      );
    }

    let currentMessages = [...messages];

    // Agentic loop: allow up to 5 tool call rounds
    for (let i = 0; i < 5; i++) {
      const response = await client.messages.create({
        model: 'claude-sonnet-4-6',
        max_tokens: 1024,
        system: `당신은 막차지킴이 AI 어시스턴트입니다. 사용자가 막차 정보를 물어보면 search_last_train 도구를 사용해 정확한 정보를 제공하세요.
답변은 친근하고 간결하게 한국어로 작성하세요. 막차 시간, 소요 시간, 환승 정보를 명확히 알려주세요.
지금 당장 출발해야 하는지 여유가 있는지도 알려주면 좋습니다.`,
        tools: MCP_TOOLS,
        messages: currentMessages,
      });

      if (response.stop_reason === 'end_turn') {
        const text = response.content
          .filter(b => b.type === 'text')
          .map(b => (b as Anthropic.TextBlock).text)
          .join('');
        return NextResponse.json({ reply: text });
      }

      if (response.stop_reason === 'tool_use') {
        const toolUseBlocks = response.content.filter(b => b.type === 'tool_use') as Anthropic.ToolUseBlock[];
        const toolResults: Anthropic.ToolResultBlockParam[] = toolUseBlocks.map(block => ({
          type: 'tool_result' as const,
          tool_use_id: block.id,
          content: executeTool(block.name, block.input as Record<string, string>),
        }));

        currentMessages = [
          ...currentMessages,
          { role: 'assistant', content: response.content },
          { role: 'user', content: toolResults },
        ];
        continue;
      }

      break;
    }

    return NextResponse.json({ reply: '죄송합니다. 응답을 생성하는 중 문제가 발생했습니다.' });
  } catch (err) {
    console.error('Chat API error:', err);
    return NextResponse.json({ error: '서버 오류가 발생했습니다.' }, { status: 500 });
  }
}
