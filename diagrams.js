const DIAGRAMS = {
  infra: {
    title: '인프라 전환 후 구조',
    layers: [{ id: 'client', label: '클라이언트' }, { id: 'edge', label: '진입점' }, { id: 'svc', label: 'ECS Fargate' }, { id: 'data', label: 'RDS' }, { id: 'cache', label: 'Redis' }, { id: 'asset', label: 'S3' }],
    zones: [
      { id: 'client', label: '클라이언트', layer: 'client', x: 0, y: 0, w: 2, h: 4.8 },
      { id: 'edge', label: '진입점', layer: 'edge', x: 2.4, y: 0, w: 4.4, h: 4.8 },
      { id: 'svc', label: 'ECS Fargate', layer: 'svc', tone: 'group', x: 7.2, y: 0, w: 2, h: 4.8 },
      { id: 'cache', label: 'Redis', layer: 'cache', x: 7.2, y: -2.4, w: 2, h: 2 },
      { id: 'data', label: 'RDS MySQL', layer: 'data', x: 9.6, y: 0, w: 2, h: 4.8 },
      { id: 'asset', label: '이미지', layer: 'asset', x: 12, y: 1.4, w: 2, h: 2 },
      { id: 'front', label: '프론트 정적 자산', layer: 'asset', x: 2.4, y: -2.4, w: 2, h: 2 }
    ],
    nodes: [
      { id: 'user', layer: 'client', icon: 'users', x: 1, y: 1.2, label: '사용자', desc: '웹 브라우저로 접속' },
      { id: 'fixed', layer: 'client', icon: 'server', x: 1, y: 3.6, label: '고정 IP 클라이언트', desc: '고정 IP로만 통신하는 클라이언트' },
      { id: 'cf', layer: 'edge', icon: 'cloud', x: 3.4, y: 1.2, label: 'CloudFront', desc: '정적 리소스 캐싱과 전송' },
      { id: 'alb', layer: 'edge', icon: 'shield', x: 5.8, y: 1.2, label: 'ALB', desc: '웹 트래픽을 여러 컨테이너로 분산' },
      { id: 'nlb', layer: 'edge', icon: 'shield', x: 5.8, y: 3.6, label: 'NLB', desc: '고정 IP 진입점' },
      { id: 'api', layer: 'svc', icon: 'server', stack: 3, x: 8.2, y: 2.4, label: 'NestJS API', desc: '오토스케일링, Rolling Update 무중단 배포' },
      { id: 'redis', layer: 'cache', icon: 'cache', x: 8.2, y: -1.4, label: 'ElastiCache', desc: 'Amazon ElastiCache (Redis)' },
      { id: 'replica', layer: 'data', icon: 'db', x: 10.6, y: 1.2, label: 'Read Replica', desc: '조회 전용. 주요 조회 API 응답속도 약 40% 개선' },
      { id: 'primary', layer: 'data', icon: 'db', x: 10.6, y: 3.6, label: 'Primary', desc: '쓰기와 최신 값이 필요한 조회' },
      { id: 's3', layer: 'asset', icon: 'bucket', x: 13, y: 2.4, label: 'S3 이미지', desc: '이미지 저장. 프론트 정적 자산과 따로 관리' },
      { id: 's3f', layer: 'asset', icon: 'bucket', x: 3.4, y: -1.4, label: 'S3 프론트', desc: '프론트엔드 정적 자산 저장. 이미지와 따로 관리' }
    ],
    edges: [['user', 'cf'], ['cf', 's3f'], ['cf', 'alb'], ['fixed', 'nlb'], ['alb', 'api'], ['nlb', 'api'], ['api', 'redis'], ['api', 's3'], ['api', 'replica'], ['api', 'primary'], ['primary', 'replica', 'p2p']],
    scenarios: [
      { id: 'front', label: '프론트 정적 자산', desc: '프론트엔드 정적 자산은 전용 S3에 두고 CloudFront가 캐싱해 보냅니다.', flows: [
        { path: ['user', 'cf', 's3f'], kind: 'req', back: true, every: 3000 }] },
      { id: 'read', label: '웹 조회', desc: '약간의 지연을 허용하는 조회는 Read Replica로 보내 쓰기 부하와 분리합니다.', flows: [
        { path: ['user', 'cf', 'alb', 'api', 'replica'], kind: 'req', back: true, every: 3000 }] },
      { id: 'fixed', label: '고정 IP 요청', desc: '고정 IP가 필요한 요청은 NLB로 들어오고, 쓰기는 Primary에 기록합니다.', flows: [
        { path: ['fixed', 'nlb', 'api', 'primary'], kind: 'req', back: true, every: 2200 },
        { path: ['primary', 'replica'], kind: 'p2p', delay: 1200, every: 2200 }] }
    ]
  },
  race: {
    title: '재고 동시 수정 문제',
    layers: [{ id: 'dev', label: '같은 품목의 디바이스' }, { id: 'api', label: 'API 서버' }, { id: 'db', label: 'RDS MySQL' }],
    zones: [
      { id: 'dev', label: '같은 품목의 디바이스', layer: 'dev', x: 0, y: 0, w: 2, h: 4.4 },
      { id: 'api', label: 'API 서버', layer: 'api', x: 2.4, y: 0, w: 2, h: 4.4 },
      { id: 'db', label: 'RDS MySQL', layer: 'db', x: 4.8, y: 1.2, w: 2, h: 2 }
    ],
    nodes: [
      { id: 'a', layer: 'dev', icon: 'chip', x: 1, y: 1, label: '디바이스 A' },
      { id: 'b', layer: 'dev', icon: 'chip', x: 1, y: 3.4, label: '디바이스 B' },
      { id: 'api1', layer: 'api', icon: 'server', x: 3.4, y: 1, label: '인스턴스 1' },
      { id: 'api2', layer: 'api', icon: 'server', x: 3.4, y: 3.4, label: '인스턴스 2' },
      { id: 'stock', layer: 'db', icon: 'db', x: 5.8, y: 2.2, label: '품목 재고' }
    ],
    edges: [['a', 'api1'], ['b', 'api2'], ['api1', 'stock'], ['api2', 'stock']],
    scenarios: [
      { id: 'read', label: '1. 동시에 읽기', desc: '두 요청이 같은 재고를 동시에 읽습니다. 예를 들어 둘 다 100을 읽습니다.', flows: [
        { path: ['a', 'api1', 'stock'], kind: 'req', back: true, every: 3000 },
        { path: ['b', 'api2', 'stock'], kind: 'req', back: true, every: 3000 }] },
      { id: 'write', label: '2. 덮어쓰기', desc: 'A가 2를 뺀 98을 저장한 뒤 B가 3을 뺀 97을 저장하면 A의 변경이 사라집니다. 맞는 값은 95입니다.', flows: [
        { path: ['api1', 'stock'], kind: 'req', every: 3000 },
        { path: ['api2', 'stock'], kind: 'alert', delay: 1000, every: 3000 }] }
    ]
  },
  lock: {
    title: '품목 단위 잠금과 재시도',
    layers: [{ id: 'dev', label: '같은 품목의 디바이스' }, { id: 'api', label: '트랜잭션 밖' }, { id: 'tx', label: '트랜잭션' }],
    zones: [
      { id: 'dev', label: '같은 품목의 디바이스', layer: 'dev', x: 0, y: 0, w: 2, h: 4.4 },
      { id: 'api', label: '트랜잭션 밖', layer: 'api', x: 2.4, y: 0, w: 2, h: 6.8 },
      { id: 'tx', label: '트랜잭션', layer: 'tx', x: 4.8, y: 1.2, w: 4.4, h: 2 }
    ],
    nodes: [
      { id: 'a', layer: 'dev', icon: 'chip', x: 1, y: 1, label: '디바이스 A' },
      { id: 'b', layer: 'dev', icon: 'chip', x: 1, y: 3.4, label: '디바이스 B' },
      { id: 'api1', layer: 'api', icon: 'server', x: 3.4, y: 1, label: '조회, 검증 A', desc: '디바이스 정보 조회와 검증' },
      { id: 'api2', layer: 'api', icon: 'server', x: 3.4, y: 3.4, label: '조회, 검증 B', desc: '디바이스 정보 조회와 검증' },
      { id: 'retry', layer: 'api', icon: 'queue', x: 3.4, y: 5.8, label: '짧은 대기', desc: '잠금 획득에 실패하면 짧은 간격으로 재시도' },
      { id: 'row', layer: 'tx', icon: 'shield', x: 5.8, y: 2.2, label: '품목 행 잠금', desc: 'SELECT FOR UPDATE NOWAIT' },
      { id: 'stock', layer: 'tx', icon: 'db', x: 8.2, y: 2.2, label: '재고 갱신', desc: '재고 변경 반영' }
    ],
    edges: [['a', 'api1'], ['b', 'api2'], ['api1', 'row'], ['api2', 'row'], ['row', 'stock'], ['api2', 'retry']],
    scenarios: [
      { id: 'get', label: '1. A가 잠금 획득', desc: 'A가 품목 행을 잠그고 재고를 읽어 갱신합니다. 잠금 구간에서는 재고 갱신과 데이터 입력만 합니다.', flows: [
        { path: ['a', 'api1', 'row', 'stock'], kind: 'req', every: 3000 }] },
      { id: 'fail', label: '2. B는 즉시 실패', desc: 'A가 잠금을 쥐고 있으면 B는 기다리지 않고 바로 실패합니다.', flows: [
        { path: ['api1', 'row', 'stock'], kind: 'req', every: 3000 },
        { path: ['b', 'api2', 'row'], kind: 'block', every: 3000 }] },
      { id: 'again', label: '3. B 재시도', desc: 'B가 잠시 뒤 다시 시도해 A가 갱신한 재고를 읽고 이어서 반영합니다. 두 변경이 모두 남습니다.', flows: [
        { path: ['api2', 'retry'], kind: 'signal', back: true, every: 3600 },
        { path: ['api2', 'row', 'stock'], kind: 'req', delay: 1600, every: 3600 }] }
    ]
  },
  process: {
    title: '알림이 얽힌 발주 처리',
    layers: [{ id: 'req', label: '요청' }, { id: 'flow', label: '한 흐름' }, { id: 'recv', label: '수신자' }],
    zones: [
      { id: 'req', label: '요청', layer: 'req', x: 0, y: 0, w: 2, h: 2 },
      { id: 'flow', label: '한 흐름으로 이어진 처리', layer: 'flow', x: 2.4, y: 0, w: 4.4, h: 2 },
      { id: 'recv', label: '수신자', layer: 'recv', x: 7.2, y: 0, w: 2, h: 2 }
    ],
    nodes: [
      { id: 'req', layer: 'req', icon: 'browser', x: 1, y: 1, label: '발주 요청' },
      { id: 'save', layer: 'flow', icon: 'db', x: 3.4, y: 1, label: '저장' },
      { id: 'noti', layer: 'flow', icon: 'bell', x: 5.8, y: 1, label: '여러 알림' },
      { id: 'recv', layer: 'recv', icon: 'users', x: 8.2, y: 1, label: '수신자' }
    ],
    edges: [['req', 'save'], ['save', 'noti'], ['noti', 'recv']],
    scenarios: [
      { id: 'all', label: '얽힌 처리', desc: '저장과 여러 알림이 한 흐름에 얽혀 있어 기능을 확장하기 어려웠습니다.', flows: [
        { path: ['req', 'save', 'noti', 'recv'], kind: 'alert', every: 3400 }] }
    ]
  },
  order: {
    title: '이벤트로 분리한 발주 처리',
    layers: [{ id: 'main', label: '발주 처리' }, { id: 'notify', label: '알림 큐' }, { id: 'fn', label: '알림 발송' }, { id: 'recv', label: '수신자' }, { id: 'fail', label: '실패 처리' }],
    zones: [
      { id: 'main', label: '발주 처리', layer: 'main', x: 0, y: -1.2, w: 4.4, h: 4.4 },
      { id: 'notify', label: '알림 큐', layer: 'notify', x: 4.8, y: 0, w: 4.4, h: 4.4 },
      { id: 'fn', label: '알림 발송', layer: 'fn', tone: 'group', x: 9.6, y: 0, w: 2, h: 2 },
      { id: 'recv', label: '수신자', layer: 'recv', x: 12, y: 0, w: 2, h: 2 },
      { id: 'mfail', label: '메시지 실패', layer: 'fail', x: 7.2, y: -2.4, w: 2, h: 2 },
      { id: 'fail', label: '메일 실패', layer: 'fail', x: 7.2, y: 4.8, w: 4.4, h: 2 }
    ],
    nodes: [
      { id: 'req', layer: 'main', icon: 'browser', x: 1, y: 2.2, label: '발주 요청', desc: 'HTTP 요청' },
      { id: 'api', layer: 'main', icon: 'server', x: 3.4, y: 2.2, label: 'NestJS API', desc: '저장이 끝나면 완료 이벤트 발행' },
      { id: 'db', layer: 'main', icon: 'db', x: 3.4, y: -0.2, label: 'MySQL', desc: '핵심 데이터를 한 트랜잭션으로 저장' },
      { id: 'eb', layer: 'notify', icon: 'bolt', x: 5.8, y: 2.2, label: 'EventBridge', desc: '완료 이벤트를 알림 큐로 전달' },
      { id: 'msg', layer: 'notify', icon: 'bell', x: 8.2, y: 1, label: '메시지 SQS' },
      { id: 'mail', layer: 'notify', icon: 'doc', x: 8.2, y: 3.4, label: '메일 SQS' },
      { id: 'fn', layer: 'fn', icon: 'bolt', x: 10.6, y: 1, label: 'Lambda', desc: '큐에 메시지가 있을 때만 실행' },
      { id: 'recv', layer: 'recv', icon: 'users', x: 13, y: 1, label: '수신자' },
      { id: 'mdlq', layer: 'fail', icon: 'queue', kind: 'bad', x: 8.2, y: -1.4, label: '메시지 DLQ', desc: '일시적인 오류는 점진적으로 재시도' },
      { id: 'dlq', layer: 'fail', icon: 'queue', kind: 'bad', x: 8.2, y: 5.8, label: '메일 DLQ', desc: '점진적으로 재시도' },
      { id: 'ops', layer: 'fail', icon: 'person', x: 10.6, y: 5.8, label: '긴급 알림', desc: '끝내 실패하면 수동 처리' }
    ],
    edges: [['req', 'api'], ['api', 'db'], ['api', 'eb'], ['eb', 'msg'], ['eb', 'mail'], ['msg', 'fn'], ['mail', 'fn'], ['fn', 'recv'], ['msg', 'mdlq'], ['mail', 'dlq'], ['dlq', 'ops']],
    scenarios: [
      { id: 'ok', label: '정상 처리', desc: '핵심 데이터를 한 번에 저장하고, 알림만 이벤트로 나눠 병렬로 보냅니다.', flows: [
        { path: ['req', 'api', 'db'], kind: 'req', back: true, every: 3600 },
        { path: ['api', 'eb'], kind: 'signal', delay: 900, every: 3600 },
        { path: ['eb', 'msg', 'fn', 'recv'], kind: 'stream', delay: 1500, every: 3600 },
        { path: ['eb', 'mail', 'fn', 'recv'], kind: 'stream', delay: 1500, every: 3600 }] },
      { id: 'retry', label: '일시적인 오류', desc: '일시적인 오류는 점진적으로 재시도하고, 다시 시도해도 성공할 수 없는 오류는 바로 실패로 처리합니다.', flows: [
        { path: ['msg', 'fn', 'recv'], kind: 'block', every: 3000 },
        { path: ['msg', 'mdlq'], kind: 'signal', back: true, delay: 700, every: 3000 }] },
      { id: 'final', label: '끝내 실패', desc: '반드시 전달해야 하는 알림이 끝내 실패하면 긴급 알림을 보내 수동으로 처리합니다.', flows: [
        { path: ['mail', 'fn', 'recv'], kind: 'block', every: 3000 },
        { path: ['mail', 'dlq'], kind: 'signal', back: true, delay: 700, every: 3000 },
        { path: ['dlq', 'ops'], kind: 'alert', delay: 1900, every: 3000 }] }
    ]
  },
  docker: {
    title: '멀티스테이지 빌드',
    layers: [{ id: 'src', label: '소스' }, { id: 'build', label: '빌드' }, { id: 'run', label: '실행' }, { id: 'reg', label: '저장소' }],
    zones: [
      { id: 'src', label: '소스', layer: 'src', x: 0, y: 0, w: 2, h: 4.4 },
      { id: 'build', label: '빌드 단계', layer: 'build', x: 2.4, y: 0, w: 2, h: 2 },
      { id: 'run', label: '실행 단계', layer: 'run', x: 4.8, y: 0, w: 2, h: 2 },
      { id: 'reg', label: '배포', layer: 'reg', x: 7.2, y: 0, w: 2, h: 2 }
    ],
    nodes: [
      { id: 'code', layer: 'src', icon: 'git', x: 1, y: 1, label: '소스 코드' },
      { id: 'junk', layer: 'src', icon: 'doc', x: 1, y: 3.4, label: '필요 없는 파일' },
      { id: 'build', layer: 'build', icon: 'bolt', x: 3.4, y: 1, label: '빌드' },
      { id: 'run', layer: 'run', icon: 'server', x: 5.8, y: 1, label: '필요한 파일만' },
      { id: 'ecr', layer: 'reg', icon: 'bucket', x: 8.2, y: 1, label: 'AWS ECR' }
    ],
    edges: [['code', 'build'], ['junk', 'build'], ['build', 'run'], ['run', 'ecr']],
    scenarios: [
      { id: 'ignore', label: '1. 불필요한 파일 제외', desc: '실행에 필요 없는 파일은 .dockerignore로 빌드에서 제외합니다.', flows: [
        { path: ['junk', 'build'], kind: 'block', every: 2400 }] },
      { id: 'stage', label: '2. 필요한 파일만 복사', desc: '빌드가 끝나면 실행에 필요한 파일만 복사합니다. 두 작업으로 이미지가 909MB에서 513MB로 줄었습니다.', flows: [
        { path: ['code', 'build', 'run', 'ecr'], kind: 'req', every: 2800 }] }
    ]
  },
  manualtest: {
    title: '사람이 확인하던 검증',
    layers: [{ id: 'man', label: '사람' }, { id: 'app', label: '서비스' }],
    zones: [
      { id: 'man', label: '사람', layer: 'man', x: 0, y: 0, w: 2, h: 2 },
      { id: 'app', label: '서비스', layer: 'app', x: 2.4, y: 0, w: 4.4, h: 2 }
    ],
    nodes: [
      { id: 'man', layer: 'man', icon: 'person', x: 1, y: 1, label: '수동 테스트' },
      { id: 'view', layer: 'app', icon: 'browser', x: 3.4, y: 1, label: '화면' },
      { id: 'srv', layer: 'app', icon: 'server', x: 5.8, y: 1, label: '서버 로직' }
    ],
    edges: [['man', 'view'], ['view', 'srv']],
    scenarios: [
      { id: 'manual', label: '화면만 확인', desc: '사람이 화면 위주로 확인해 백엔드 로직까지는 검증하기 어려웠습니다.', flows: [
        { path: ['man', 'view'], kind: 'req', back: true, every: 2400 },
        { path: ['view', 'srv'], kind: 'block', delay: 700, every: 2400 }] }
    ]
  },
  autotest: {
    title: '자동 테스트',
    layers: [{ id: 'man', label: '사람' }, { id: 'ci', label: 'CI' }, { id: 'test', label: '테스트' }],
    zones: [
      { id: 'man', label: '사람', layer: 'man', x: 0, y: 1.2, w: 2, h: 2 },
      { id: 'ci', label: 'CI', layer: 'ci', x: 2.4, y: 1.2, w: 2, h: 2 },
      { id: 'test', label: '테스트', layer: 'test', x: 4.8, y: 0, w: 2, h: 4.4 }
    ],
    nodes: [
      { id: 'dev', layer: 'man', icon: 'person', x: 1, y: 2.2, label: '코드 변경' },
      { id: 'ci', layer: 'ci', icon: 'git', x: 3.4, y: 2.2, label: 'GitHub Actions' },
      { id: 'unit', layer: 'test', icon: 'shield', x: 5.8, y: 1, label: '단위 테스트' },
      { id: 'integ', layer: 'test', icon: 'shield', x: 5.8, y: 3.4, label: '통합 테스트' }
    ],
    edges: [['dev', 'ci'], ['ci', 'unit'], ['ci', 'integ']],
    scenarios: [
      { id: 'run', label: '자동 검증', desc: '코드가 바뀌면 재고와 발주 같은 핵심 로직의 비즈니스 규칙을 자동으로 확인합니다.', flows: [
        { path: ['dev', 'ci', 'unit'], kind: 'req', back: true, every: 3400 },
        { path: ['dev', 'ci', 'integ'], kind: 'req', back: true, every: 3400 }] }
    ]
  },
  fourquery: {
    title: '쿼리 4개로 나뉜 조회',
    layers: [{ id: 'app', label: '서버' }, { id: 'db', label: 'MySQL' }],
    zones: [
      { id: 'app', label: '서버', layer: 'app', x: 0, y: 3.6, w: 4.4, h: 2 },
      { id: 'db', label: 'MySQL', layer: 'db', x: 4.8, y: 0, w: 2, h: 9.2 }
    ],
    nodes: [
      { id: 'api', layer: 'app', icon: 'server', x: 1, y: 4.6, label: 'API' },
      { id: 'orm', layer: 'app', icon: 'bolt', x: 3.4, y: 4.6, label: 'Prisma' },
      { id: 'q1', layer: 'db', icon: 'db', x: 5.8, y: 1, label: '쿼리 1' },
      { id: 'q2', layer: 'db', icon: 'db', x: 5.8, y: 3.4, label: '쿼리 2' },
      { id: 'q3', layer: 'db', icon: 'db', x: 5.8, y: 5.8, label: '쿼리 3' },
      { id: 'q4', layer: 'db', icon: 'db', x: 5.8, y: 8.2, label: '쿼리 4' }
    ],
    edges: [['api', 'orm'], ['orm', 'q1'], ['orm', 'q2'], ['orm', 'q3'], ['orm', 'q4']],
    scenarios: [
      { id: 'four', label: '순차 실행', desc: 'JOIN 한 번이면 될 조회가 쿼리 4개로 나뉘어 차례로 실행되었습니다.', flows: [
        { path: ['orm', 'q1'], kind: 'alert', back: true, every: 6400 },
        { path: ['orm', 'q2'], kind: 'alert', back: true, delay: 1600, every: 6400 },
        { path: ['orm', 'q3'], kind: 'alert', back: true, delay: 3200, every: 6400 },
        { path: ['orm', 'q4'], kind: 'alert', back: true, delay: 4800, every: 6400 }] }
    ]
  },
  onequery: {
    title: '쿼리 1개로 통합한 조회',
    layers: [{ id: 'app', label: '서버' }, { id: 'db', label: 'MySQL' }],
    zones: [
      { id: 'app', label: '서버', layer: 'app', x: 0, y: 0, w: 4.4, h: 2 },
      { id: 'db', label: 'MySQL', layer: 'db', x: 4.8, y: 0, w: 4.4, h: 2 }
    ],
    nodes: [
      { id: 'api', layer: 'app', icon: 'server', x: 1, y: 1, label: 'API' },
      { id: 'orm', layer: 'app', icon: 'bolt', x: 3.4, y: 1, label: 'Prisma', desc: 'relationLoadStrategy 적용' },
      { id: 'sub', layer: 'db', icon: 'doc', x: 5.8, y: 1, label: 'SubQuery 1개', desc: 'JSON 함수로 결과를 묶음' },
      { id: 'db', layer: 'db', icon: 'db', x: 8.2, y: 1, label: '테이블' }
    ],
    edges: [['api', 'orm'], ['orm', 'sub'], ['sub', 'db']],
    scenarios: [
      { id: 'one', label: '한 번에 조회', desc: 'relationLoadStrategy를 적용해 SubQuery와 JSON 함수를 쓰는 쿼리 하나로 조회합니다.', flows: [
        { path: ['api', 'orm', 'sub', 'db'], kind: 'req', back: true, every: 2800 }] }
    ]
  },
  dupquery: {
    title: '중복된 조회 로직',
    layers: [{ id: 'req', label: '요구사항' }, { id: 'feat', label: '기능' }, { id: 'logic', label: '로직' }],
    zones: [
      { id: 'req', label: '요구사항', layer: 'req', x: 0, y: 1.2, w: 2, h: 2 },
      { id: 'feat', label: '기능', layer: 'feat', x: 2.4, y: 0, w: 2, h: 4.4 },
      { id: 'logic', label: '중복', layer: 'logic', x: 4.8, y: 0, w: 2, h: 4.4 }
    ],
    nodes: [
      { id: 'req', layer: 'req', icon: 'person', x: 1, y: 2.2, label: '요구사항 변경' },
      { id: 'json', layer: 'feat', icon: 'browser', x: 3.4, y: 1, label: 'JSON 응답' },
      { id: 'xls', layer: 'feat', icon: 'doc', x: 3.4, y: 3.4, label: '엑셀 다운로드' },
      { id: 'l1', layer: 'logic', icon: 'chip', x: 5.8, y: 1, label: '재고 조회 로직' },
      { id: 'l2', layer: 'logic', icon: 'chip', x: 5.8, y: 3.4, label: '재고 조회 로직' }
    ],
    edges: [['req', 'json'], ['req', 'xls'], ['json', 'l1'], ['xls', 'l2']],
    scenarios: [
      { id: 'dup', label: '두 곳 수정', desc: '같은 조회 로직이 두 기능에 따로 있어, 요구사항이 바뀔 때마다 두 곳을 모두 고쳐야 했습니다.', flows: [
        { path: ['req', 'json', 'l1'], kind: 'alert', every: 2800 },
        { path: ['req', 'xls', 'l2'], kind: 'alert', every: 2800 }] }
    ]
  },
  translate: {
    title: '번역 API 개선',
    layers: [{ id: 'man', label: '사용자' }, { id: 'srv', label: '서버' }, { id: 'ext', label: 'Google 번역 API' }],
    zones: [
      { id: 'man', label: '사용자', layer: 'man', x: 0, y: 1.2, w: 2, h: 2 },
      { id: 'srv', label: '서버', layer: 'srv', x: 2.4, y: 1.2, w: 2, h: 4.4 },
      { id: 'ext', label: 'Google 번역 API', layer: 'ext', x: 4.8, y: 0, w: 2, h: 4.4 }
    ],
    nodes: [
      { id: 'user', layer: 'man', icon: 'person', x: 1, y: 2.2, label: '서류 번역' },
      { id: 'api', layer: 'srv', icon: 'server', x: 3.4, y: 2.2, label: '번역 API' },
      { id: 'db', layer: 'srv', icon: 'db', x: 3.4, y: 4.6, label: '저장한 국가 정보' },
      { id: 'meta', layer: 'ext', icon: 'doc', x: 5.8, y: 1, label: '지원 국가 정보' },
      { id: 'tr', layer: 'ext', icon: 'cloud', x: 5.8, y: 3.4, label: '번역' }
    ],
    edges: [['user', 'api'], ['api', 'meta'], ['api', 'tr'], ['api', 'db']],
    scenarios: [
      { id: 'old', label: '개선 전 3초', desc: '요청할 때마다 지원 국가 정보를 Google에서 다시 가져왔습니다.', flows: [
        { path: ['api', 'meta'], kind: 'alert', back: true, every: 4200 },
        { path: ['user', 'api', 'tr'], kind: 'req', back: true, delay: 1600, every: 4200 }] },
      { id: 'new', label: '개선 후 0.9초', desc: '지원 국가 정보는 서버를 시작할 때 한 번만 가져와 DB에 저장하고, 요청할 때는 DB에서 읽습니다.', flows: [
        { path: ['api', 'db'], kind: 'signal', back: true, every: 2600 },
        { path: ['user', 'api', 'tr'], kind: 'req', back: true, every: 2600 }] }
    ]
  },
  jenkins: {
    title: 'Jenkins 배포 파이프라인',
    layers: [{ id: 'man', label: '사람' }, { id: 'ci', label: '자동 검사' }, { id: 'env', label: '환경' }],
    zones: [
      { id: 'dev', label: '개발자', layer: 'man', x: 0, y: 0, w: 2, h: 2 },
      { id: 'ci', label: '자동 검사', layer: 'ci', x: 2.4, y: 0, w: 4.4, h: 2 },
      { id: 'rev', label: '리뷰', layer: 'man', x: 7.2, y: 0, w: 2, h: 2 },
      { id: 'env', label: '배포', layer: 'env', x: 9.6, y: 0, w: 2, h: 2 }
    ],
    nodes: [
      { id: 'dev', layer: 'man', icon: 'person', x: 1, y: 1, label: 'PR 생성' },
      { id: 'ci', layer: 'ci', icon: 'bolt', x: 3.4, y: 1, label: 'Jenkins 테스트' },
      { id: 'cov', layer: 'ci', icon: 'chart', x: 5.8, y: 1, label: '커버리지 60%', desc: 'SonarQube로 확인' },
      { id: 'rev', layer: 'man', icon: 'person', x: 8.2, y: 1, label: '리뷰 승인' },
      { id: 'env', layer: 'env', icon: 'server', x: 10.6, y: 1, label: '개발, 운영', desc: 'SCP로 자동 배포' }
    ],
    edges: [['dev', 'ci'], ['ci', 'cov'], ['cov', 'rev'], ['rev', 'env']],
    scenarios: [
      { id: 'pass', label: '통과', desc: '테스트와 커버리지 기준을 통과하고 PR이 승인되면 자동으로 배포합니다.', flows: [
        { path: ['dev', 'ci', 'cov', 'rev', 'env'], kind: 'req', every: 3400 }] },
      { id: 'fail', label: '기준 미달', desc: '테스트가 실패하거나 커버리지가 60% 미만이면 머지할 수 없습니다.', flows: [
        { path: ['dev', 'ci', 'cov'], kind: 'req', every: 3000 },
        { path: ['cov', 'rev'], kind: 'block', delay: 1100, every: 3000 }] }
    ]
  },
  fido: {
    title: 'FIDO 등록과 인증',
    layers: [{ id: 'man', label: '사용자' }, { id: 'dev', label: '사용자 기기' }, { id: 'srv', label: '서버' }],
    zones: [
      { id: 'man', label: '사용자', layer: 'man', x: 0, y: 0, w: 2, h: 2 },
      { id: 'dev', label: '사용자 기기', layer: 'dev', x: 2.4, y: 0, w: 2, h: 4.4 },
      { id: 'srv', label: '서버', layer: 'srv', x: 4.8, y: 0, w: 4.4, h: 2 }
    ],
    nodes: [
      { id: 'user', layer: 'man', icon: 'person', x: 1, y: 1, label: '사용자' },
      { id: 'web', layer: 'dev', icon: 'browser', x: 3.4, y: 1, label: '브라우저' },
      { id: 'key', layer: 'dev', icon: 'lock', x: 3.4, y: 3.4, label: '인증장치', desc: '개인 키 보관' },
      { id: 'srv', layer: 'srv', icon: 'shield', x: 5.8, y: 1, label: 'FIDO 서버', desc: 'SimpleWebAuthn 사용' },
      { id: 'db', layer: 'srv', icon: 'db', x: 8.2, y: 1, label: '공개 키' }
    ],
    edges: [['user', 'web'], ['web', 'key'], ['web', 'srv'], ['srv', 'db']],
    scenarios: [
      { id: 'reg', label: '공개 키 등록', desc: '서버가 보낸 값으로 인증장치가 키 한 쌍을 만들고, 서버는 응답을 검증한 뒤 공개 키만 저장합니다.', flows: [
        { path: ['srv', 'web', 'key'], kind: 'req', every: 4200 },
        { path: ['key', 'web', 'srv', 'db'], kind: 'res', delay: 1500, every: 4200 }] },
      { id: 'auth', label: '공개 키 인증', desc: '인증장치가 서버가 보낸 값에 개인 키로 서명하고, 서버는 저장한 공개 키로 서명을 확인합니다.', flows: [
        { path: ['srv', 'web', 'key'], kind: 'req', every: 4200 },
        { path: ['key', 'web', 'srv'], kind: 'res', delay: 1500, every: 4200 },
        { path: ['db', 'srv'], kind: 'signal', delay: 2300, every: 4200 }] }
    ]
  },
  fidofix: {
    title: '라이브러리 문제 해결',
    layers: [{ id: 'test', label: '검증' }, { id: 'srv', label: '서버' }, { id: 'oss', label: '오픈소스' }, { id: 'man', label: '사람' }],
    zones: [
      { id: 'test', label: '검증', layer: 'test', x: 0, y: 0, w: 2, h: 2 },
      { id: 'srv', label: '서버', layer: 'srv', x: 2.4, y: 0, w: 2, h: 2 },
      { id: 'oss', label: '오픈소스', layer: 'oss', x: 4.8, y: 0, w: 2, h: 2 },
      { id: 'man', label: '사람', layer: 'man', x: 2.4, y: 2.8, w: 2, h: 2 }
    ],
    nodes: [
      { id: 'tool', layer: 'test', icon: 'shield', x: 1, y: 1, label: 'FIDO 테스트 툴' },
      { id: 'srv', layer: 'srv', icon: 'server', x: 3.4, y: 1, label: 'FIDO 서버' },
      { id: 'lib', layer: 'oss', icon: 'git', x: 5.8, y: 1, label: 'SimpleWebAuthn' },
      { id: 'me', layer: 'man', icon: 'person', x: 3.4, y: 3.8, label: '원인 분석' }
    ],
    edges: [['tool', 'srv'], ['srv', 'lib'], ['me', 'lib']],
    scenarios: [
      { id: 'err', label: '1. 오류 추적', desc: '테스트 툴의 인증 오류를 따라가 라이브러리가 FIDO 규격과 일부 다르다는 것을 찾았습니다.', flows: [
        { path: ['tool', 'srv', 'lib'], kind: 'alert', every: 2800 }] },
      { id: 'issue', label: '2. 이슈 제기', desc: '라이브러리의 GitHub 저장소에 이슈를 올렸습니다.', flows: [
        { path: ['me', 'lib'], kind: 'req', every: 2600 }] },
      { id: 'fix', label: '3. 수정 반영', desc: '수정된 라이브러리로 문제를 해결했습니다.', flows: [
        { path: ['lib', 'srv', 'tool'], kind: 'res', every: 2800 }] }
    ]
  },
  onprem: {
    title: 'On-Premise 전환',
    layers: [{ id: 'aws', label: 'AWS' }, { id: 'move', label: '이관' }, { id: 'prem', label: 'On-Premise' }, { id: 'man', label: '사용자' }],
    zones: [
      { id: 'aws', label: 'AWS Lightsail', layer: 'aws', x: 0, y: 0, w: 2, h: 4.4 },
      { id: 'move', label: '이관', layer: 'move', x: 2.4, y: 2.4, w: 2, h: 2 },
      { id: 'prem', label: '고객사 서버실', layer: 'prem', x: 4.8, y: 0, w: 4.4, h: 4.4 },
      { id: 'man', label: '사용자', layer: 'man', x: 9.6, y: 0, w: 2, h: 2 }
    ],
    nodes: [
      { id: 'old', layer: 'aws', icon: 'server', x: 1, y: 1, label: '기존 서버' },
      { id: 'mongo', layer: 'aws', icon: 'db', x: 1, y: 3.4, label: 'MongoDB' },
      { id: 'batch', layer: 'move', icon: 'clock', x: 3.4, y: 3.4, label: '이관 배치', desc: '특정 시간마다 순차 이관' },
      { id: 'mysql', layer: 'prem', icon: 'db', x: 5.8, y: 3.4, label: 'MySQL' },
      { id: 'app', layer: 'prem', icon: 'server', x: 5.8, y: 1, label: 'Node.js', desc: 'PM2로 프로세스 관리' },
      { id: 'nginx', layer: 'prem', icon: 'shield', x: 8.2, y: 1, label: 'Nginx', desc: '리버스 프록시' },
      { id: 'user', layer: 'man', icon: 'users', x: 10.6, y: 1, label: '사용자' }
    ],
    edges: [['old', 'mongo'], ['mongo', 'batch'], ['batch', 'mysql'], ['app', 'mysql'], ['nginx', 'app'], ['user', 'nginx']],
    scenarios: [
      { id: 'move', label: '데이터 이관', desc: '배치가 MongoDB 데이터를 순차적으로 읽어 정합성을 검증하며 MySQL로 옮겼습니다.', flows: [
        { path: ['mongo', 'batch', 'mysql'], kind: 'stream', every: 1800 }] },
      { id: 'serve', label: '전환 후 서비스', desc: '고객사 서버실의 Nginx가 요청을 받아 Node.js 서버로 전달합니다.', flows: [
        { path: ['user', 'nginx', 'app', 'mysql'], kind: 'req', back: true, every: 3400 }] }
    ]
  },
  handreport: {
    title: '수기 보고',
    layers: [{ id: 'nat', label: '해외 지사' }, { id: 'man', label: '사람' }, { id: 'out', label: '보고서' }],
    zones: [
      { id: 'nat', label: '해외 지사', layer: 'nat', x: 0, y: 0, w: 2, h: 6.8 },
      { id: 'man', label: '사람', layer: 'man', x: 2.4, y: 2.4, w: 2, h: 2 },
      { id: 'out', label: '보고서', layer: 'out', x: 4.8, y: 2.4, w: 2, h: 2 }
    ],
    nodes: [
      { id: 'a', layer: 'nat', icon: 'doc', x: 1, y: 1, label: '지사 A' },
      { id: 'b', layer: 'nat', icon: 'doc', x: 1, y: 3.4, label: '지사 B' },
      { id: 'c', layer: 'nat', icon: 'doc', x: 1, y: 5.8, label: '지사 C' },
      { id: 'man', layer: 'man', icon: 'person', x: 3.4, y: 3.4, label: '수동 취합' },
      { id: 'xls', layer: 'out', icon: 'doc', x: 5.8, y: 3.4, label: '엑셀 수기 작성' }
    ],
    edges: [['a', 'man'], ['b', 'man'], ['c', 'man'], ['man', 'xls']],
    scenarios: [
      { id: 'hand', label: '수동 취합', desc: '나라마다 형식이 다른 파일을 받아 사람이 직접 취합하고 엑셀에 옮겨 적었습니다.', flows: [
        { path: ['a', 'man', 'xls'], kind: 'alert', every: 4200 },
        { path: ['b', 'man', 'xls'], kind: 'alert', delay: 1400, every: 4200 },
        { path: ['c', 'man', 'xls'], kind: 'alert', delay: 2800, every: 4200 }] }
    ]
  },
  autoreport: {
    title: '자동 수집과 보고',
    layers: [{ id: 'nat', label: '지사 API' }, { id: 'srv', label: '서버' }, { id: 'out', label: '전달' }, { id: 'man', label: '사람' }],
    zones: [
      { id: 'nat', label: '지사 API', layer: 'nat', x: 0, y: 0, w: 2, h: 6.8 },
      { id: 'srv', label: '서버', layer: 'srv', x: 2.4, y: 1.2, w: 4.4, h: 4.4 },
      { id: 'out', label: '보고서', layer: 'out', x: 7.2, y: 1.2, w: 2, h: 2 },
      { id: 'rep', label: '보고자', layer: 'man', x: 9.6, y: 1.2, w: 2, h: 2 },
      { id: 'op', label: '담당자', layer: 'man', x: 7.2, y: 3.6, w: 2, h: 2 }
    ],
    nodes: [
      { id: 'a', layer: 'nat', icon: 'cloud', x: 1, y: 1, label: '지사 A' },
      { id: 'b', layer: 'nat', icon: 'cloud', x: 1, y: 3.4, label: '지사 B' },
      { id: 'c', layer: 'nat', icon: 'cloud', x: 1, y: 5.8, label: '지사 C' },
      { id: 'batch', layer: 'srv', icon: 'clock', x: 3.4, y: 3.4, label: '1시간 배치', desc: 'Spring Quartz' },
      { id: 'db', layer: 'srv', icon: 'db', x: 5.8, y: 2.2, label: 'Oracle' },
      { id: 'mail', layer: 'srv', icon: 'bell', x: 5.8, y: 4.6, label: '메일 발송', desc: 'JavaMailSender, Thymeleaf' },
      { id: 'xls', layer: 'out', icon: 'doc', x: 8.2, y: 2.2, label: '엑셀 자동 생성', desc: 'Jxls' },
      { id: 'rep', layer: 'man', icon: 'person', x: 10.6, y: 2.2, label: '다운로드' },
      { id: 'op', layer: 'man', icon: 'person', x: 8.2, y: 4.6, label: '장애 확인' }
    ],
    edges: [['a', 'batch'], ['b', 'batch'], ['c', 'batch'], ['batch', 'db'], ['batch', 'mail'], ['db', 'xls'], ['xls', 'rep'], ['mail', 'op']],
    scenarios: [
      { id: 'collect', label: '수집과 보고서', desc: '1시간마다 지사 데이터를 모아 저장하고, 보고자는 완성된 엑셀을 내려받습니다.', flows: [
        { path: ['a', 'batch', 'db'], kind: 'stream', every: 3000 },
        { path: ['b', 'batch', 'db'], kind: 'stream', every: 3000 },
        { path: ['c', 'batch', 'db'], kind: 'stream', every: 3000 },
        { path: ['db', 'xls', 'rep'], kind: 'res', delay: 1500, every: 3000 }] },
      { id: 'fail', label: '장애 알림', desc: '장애가 생기면 담당자에게 자동으로 메일을 보냅니다.', flows: [
        { path: ['b', 'batch'], kind: 'block', every: 3000 },
        { path: ['batch', 'mail', 'op'], kind: 'alert', delay: 800, every: 3000 }] }
    ]
  },
  ontology: {
    title: '개발 지식 온톨로지',
    layers: [{ id: 'ai', label: 'AI' }, { id: 'find', label: '검색' }, { id: 'check', label: '근거 검증' }],
    zones: [
      { id: 'ai', label: 'AI', layer: 'ai', x: 0, y: 1.2, w: 2, h: 2 },
      { id: 'find', label: '검색', layer: 'find', x: 2.4, y: 0, w: 9.2, h: 2 },
      { id: 'check', label: '근거 검증', layer: 'check', x: 2.4, y: 2.8, w: 6.8, h: 4.4 }
    ],
    nodes: [
      { id: 'ai', layer: 'ai', icon: 'bolt', x: 1, y: 2.2, label: 'AI' },
      { id: 'q', layer: 'find', icon: 'queue', x: 3.4, y: 1, label: '여러 질문 표현' },
      { id: 'idx', layer: 'find', icon: 'db', x: 5.8, y: 1, label: '절 색인', desc: 'BM25' },
      { id: 'rrf', layer: 'find', icon: 'chart', x: 8.2, y: 1, label: '순위 합치기', desc: 'RRF' },
      { id: 'ev', layer: 'find', icon: 'doc', x: 10.6, y: 1, label: '출처 있는 근거', desc: 'Git 커밋과 원문 해시' },
      { id: 'prop', layer: 'check', icon: 'chip', x: 3.4, y: 3.8, label: '개념 제안' },
      { id: 'ver', layer: 'check', icon: 'shield', x: 5.8, y: 3.8, label: '검증 에이전트' },
      { id: 'src', layer: 'check', icon: 'doc', x: 5.8, y: 6.2, label: '원문' },
      { id: 'ok', layer: 'check', icon: 'db', x: 8.2, y: 3.8, label: '승인된 지식' }
    ],
    edges: [['ai', 'q'], ['q', 'idx'], ['idx', 'rrf'], ['rrf', 'ev'], ['ai', 'prop'], ['prop', 'ver'], ['ver', 'src'], ['ver', 'ok']],
    scenarios: [
      { id: 'find', label: '근거 검색', desc: '한 질문을 여러 표현으로 검색하고 순위를 합쳐, 출처가 있는 근거를 돌려줍니다.', flows: [
        { path: ['ai', 'q', 'idx', 'rrf', 'ev'], kind: 'req', back: true, every: 4600 }] },
      { id: 'check', label: '근거 검증', desc: 'AI가 제안한 개념은 다른 검증 에이전트가 원문과 대조해 승인한 것만 지식에 반영합니다.', flows: [
        { path: ['ai', 'prop', 'ver', 'ok'], kind: 'req', every: 3600 },
        { path: ['ver', 'src'], kind: 'signal', back: true, delay: 1000, every: 3600 }] }
    ]
  },
  excelbook: {
    title: '엑셀 출석부',
    layers: [{ id: 'man', label: '사람' }, { id: 'file', label: '엑셀 파일' }, { id: 'stat', label: '통계' }],
    zones: [
      { id: 'man', label: '사람', layer: 'man', x: 0, y: 0, w: 2, h: 4.4 },
      { id: 'file', label: '각자 가진 엑셀', layer: 'file', x: 2.4, y: 0, w: 2, h: 4.4 },
      { id: 'stat', label: '통계', layer: 'stat', x: 4.8, y: 1.2, w: 2, h: 2 }
    ],
    nodes: [
      { id: 'a', layer: 'man', icon: 'person', x: 1, y: 1, label: '담당자 A' },
      { id: 'b', layer: 'man', icon: 'person', x: 1, y: 3.4, label: '담당자 B' },
      { id: 'fa', layer: 'file', icon: 'doc', x: 3.4, y: 1, label: '출석부 A' },
      { id: 'fb', layer: 'file', icon: 'doc', x: 3.4, y: 3.4, label: '출석부 B' },
      { id: 'st', layer: 'stat', icon: 'chart', x: 5.8, y: 2.2, label: '출석 통계' }
    ],
    edges: [['a', 'fa'], ['b', 'fb'], ['fa', 'st'], ['fb', 'st']],
    scenarios: [
      { id: 'diff', label: '서로 다른 출석부', desc: '각자 파일로 관리해 사람마다 가진 출석 현황이 달랐습니다.', flows: [
        { path: ['a', 'fa'], kind: 'req', every: 2400 },
        { path: ['b', 'fb'], kind: 'alert', every: 2400 }] },
      { id: 'stat', label: '어려운 통계', desc: '통계를 내기 어려워 매년 출석상을 정하기 힘들었습니다.', flows: [
        { path: ['fa', 'st'], kind: 'block', every: 2400 },
        { path: ['fb', 'st'], kind: 'block', every: 2400 }] }
    ]
  },
  sdd: {
    title: 'AI 개발 파이프라인',
    layers: [{ id: 'man', label: '사람' }, { id: 'dev', label: '개발 순서' }, { id: 'gate', label: '자동 검사' }, { id: 'db', label: 'DB' }],
    zones: [
      { id: 'man', label: '사람', layer: 'man', x: 0, y: 2.4, w: 2, h: 2 },
      { id: 'dev', label: '개발 순서', layer: 'dev', x: 2.4, y: 2.4, w: 6.8, h: 2 },
      { id: 'hook', label: '편집 전', layer: 'gate', x: 4.8, y: 0, w: 2, h: 2 },
      { id: 'lint', label: '작업 종료 시', layer: 'gate', x: 4.8, y: 4.8, w: 2, h: 2 },
      { id: 'db', label: 'DB', layer: 'db', x: 9.6, y: 2.4, w: 2, h: 2 }
    ],
    nodes: [
      { id: 'me', layer: 'man', icon: 'person', x: 1, y: 3.4, label: '1인 개발' },
      { id: 'spec', layer: 'dev', icon: 'doc', x: 3.4, y: 3.4, label: '요구사항 명세' },
      { id: 'code', layer: 'dev', icon: 'git', x: 5.8, y: 3.4, label: '백엔드, 프론트' },
      { id: 'test', layer: 'dev', icon: 'shield', x: 8.2, y: 3.4, label: '통합 테스트' },
      { id: 'hook', layer: 'gate', icon: 'lock', x: 5.8, y: 1, label: '파일 보호', desc: '.env, lockfile, migration SQL' },
      { id: 'lint', layer: 'gate', icon: 'chart', x: 5.8, y: 5.8, label: '린트, 타입 검사' },
      { id: 'db', layer: 'db', icon: 'db', x: 10.6, y: 3.4, label: '테스트용 DB' }
    ],
    edges: [['me', 'spec'], ['spec', 'code'], ['code', 'test'], ['code', 'hook'], ['code', 'lint'], ['test', 'db']],
    scenarios: [
      { id: 'flow', label: '순서대로 개발', desc: '요구사항 명세, 백엔드, 프론트, 테스트 순서로 진행하고 테스트는 테스트용 DB로 검증합니다.', flows: [
        { path: ['me', 'spec', 'code', 'test', 'db'], kind: 'req', every: 3400 }] },
      { id: 'hook', label: '파일 보호', desc: 'AI가 .env, lockfile, migration SQL을 고치려 하면 Hook이 막습니다.', flows: [
        { path: ['code', 'hook'], kind: 'block', every: 2200 }] },
      { id: 'lint', label: '종료 시 검사', desc: '작업이 끝나면 린트와 타입 검사를 자동으로 실행합니다.', flows: [
        { path: ['code', 'lint'], kind: 'signal', back: true, every: 2400 }] }
    ]
  },
  aibefore: {
    title: '규약이 없던 AI 작업',
    layers: [{ id: 'man', label: '사람' }, { id: 'ai', label: 'AI' }, { id: 'code', label: '코드' }],
    zones: [
      { id: 'dev', label: '개발자', layer: 'man', x: 0, y: 2.4, w: 2, h: 2 },
      { id: 'ai', label: 'AI', layer: 'ai', x: 2.4, y: 2.4, w: 2, h: 2 },
      { id: 'code', label: '코드', layer: 'code', x: 4.8, y: 0, w: 4.4, h: 6.8 },
      { id: 'rev', label: '리뷰', layer: 'man', x: 9.6, y: 2.4, w: 2, h: 2 }
    ],
    nodes: [
      { id: 'dev', layer: 'man', icon: 'person', x: 1, y: 3.4, label: '작업 요청' },
      { id: 'ai', layer: 'ai', icon: 'bolt', x: 3.4, y: 3.4, label: 'Claude Code' },
      { id: 'dep', layer: 'code', icon: 'lock', x: 5.8, y: 1, label: '쓰지 않는 도메인', desc: 'Deprecated 도메인' },
      { id: 'other', layer: 'code', icon: 'doc', x: 5.8, y: 5.8, label: '관련 없는 파일' },
      { id: 'target', layer: 'code', icon: 'git', x: 8.2, y: 3.4, label: '작업 대상' },
      { id: 'rev', layer: 'man', icon: 'person', x: 10.6, y: 3.4, label: '리뷰어' }
    ],
    edges: [['dev', 'ai'], ['ai', 'dep'], ['ai', 'other'], ['ai', 'target'], ['target', 'rev']],
    scenarios: [
      { id: 'dep', label: '쓰지 않는 도메인 수정', desc: 'AI가 더는 쓰지 않는 도메인까지 수정하려 했습니다.', flows: [
        { path: ['dev', 'ai', 'dep'], kind: 'alert', every: 2600 }] },
      { id: 'other', label: '관련 없는 파일 수정', desc: '맥락이 지나치게 많아져 요청과 관련 없는 파일까지 고쳤습니다.', flows: [
        { path: ['dev', 'ai', 'other'], kind: 'alert', every: 2600 }] },
      { id: 'rev', label: '리뷰에서 반복 지적', desc: '떨어진 품질을 사람이 리뷰 단계에서 매번 지적해야 했습니다.', flows: [
        { path: ['dev', 'ai', 'target', 'rev'], kind: 'req', every: 3400 },
        { path: ['rev', 'target'], kind: 'alert', delay: 1700, every: 3400 }] }
    ]
  },
  airules: {
    title: '팀 AI 협업 규약',
    layers: [{ id: 'rule', label: '규약' }, { id: 'ai', label: 'AI' }, { id: 'ban', label: '수정 금지' }, { id: 'tool', label: '반복 작업' }, { id: 'check', label: '자동 검증' }, { id: 'man', label: '사람' }],
    zones: [
      { id: 'rule', label: 'CLAUDE.md 3단계', layer: 'rule', x: 0, y: 0, w: 2, h: 6.8 },
      { id: 'ai', label: 'AI', layer: 'ai', x: 2.4, y: 2.4, w: 2, h: 2 },
      { id: 'ban', label: '수정 금지', layer: 'ban', x: 4.8, y: 0, w: 2, h: 2 },
      { id: 'tool', label: '반복 작업', layer: 'tool', x: 4.8, y: 4.8, w: 2, h: 2 },
      { id: 'check', label: '자동 검증', layer: 'check', x: 7.2, y: 2.4, w: 4.4, h: 4.4 },
      { id: 'man', label: '사람', layer: 'man', x: 12, y: 2.4, w: 2, h: 2 }
    ],
    nodes: [
      { id: 'root', layer: 'rule', icon: 'doc', x: 1, y: 1, label: '프로젝트 루트', desc: '모든 작업에 적용하는 규칙' },
      { id: 'src', layer: 'rule', icon: 'doc', x: 1, y: 3.4, label: 'src' },
      { id: 'dom', layer: 'rule', icon: 'doc', x: 1, y: 5.8, label: '도메인별' },
      { id: 'ai', layer: 'ai', icon: 'bolt', x: 3.4, y: 3.4, label: 'Claude Code' },
      { id: 'dep', layer: 'ban', icon: 'lock', x: 5.8, y: 1, label: '쓰지 않는 도메인', desc: '규약에 적은 수정 금지 대상' },
      { id: 'tool', layer: 'tool', icon: 'queue', x: 5.8, y: 5.8, label: 'Subagent, Skill', desc: '각각 3종' },
      { id: 'code', layer: 'check', icon: 'git', x: 8.2, y: 3.4, label: '변경한 코드' },
      { id: 'lint', layer: 'check', icon: 'chart', x: 8.2, y: 5.8, label: '린트, 포맷', desc: 'PostToolUse Hook. 편집한 파일만 eslint, prettier' },
      { id: 'stop', layer: 'check', icon: 'shield', x: 10.6, y: 3.4, label: '자가 리뷰', desc: 'Stop Hook. 버그 점검 뒤 품질 리뷰' },
      { id: 'rev', layer: 'man', icon: 'person', x: 13, y: 3.4, label: '리뷰어', desc: '설계 리뷰에 집중' }
    ],
    edges: [['root', 'ai'], ['src', 'ai'], ['dom', 'ai'], ['ai', 'dep'], ['ai', 'tool'], ['ai', 'code'], ['code', 'lint'], ['code', 'stop'], ['stop', 'rev']],
    scenarios: [
      { id: 'ctx', label: '맥락 전달', desc: '규칙을 루트, src, 도메인별로 나눠 필요한 맥락만 전달합니다.', flows: [
        { path: ['root', 'ai'], kind: 'stream', every: 2400 },
        { path: ['src', 'ai'], kind: 'stream', every: 2400 },
        { path: ['dom', 'ai'], kind: 'stream', every: 2400 }] },
      { id: 'ban', label: '수정 금지', desc: '사용하지 않는 도메인을 규약에 적어 AI가 건드리지 않게 합니다.', flows: [
        { path: ['ai', 'dep'], kind: 'block', every: 2200 }] },
      { id: 'tool', label: '반복 작업', desc: '문서화와 점검은 Subagent에, 커밋, 마이그레이션, 테스트 생성은 Skill에 맡깁니다.', flows: [
        { path: ['ai', 'tool'], kind: 'req', back: true, every: 2600 }] },
      { id: 'check', label: '자동 검증', desc: '편집한 파일은 바로 린트하고, 작업이 끝나면 AI가 스스로 리뷰합니다. 사람은 설계 리뷰에 집중합니다.', flows: [
        { path: ['ai', 'code', 'stop', 'rev'], kind: 'req', every: 3400 },
        { path: ['code', 'lint'], kind: 'signal', back: true, delay: 700, every: 3400 }] }
    ]
  },
  deviceblind: {
    title: '직접 조회해야 알던 디바이스 이상',
    layers: [{ id: 'dev', label: '디바이스' }, { id: 'sys', label: '시스템' }, { id: 'man', label: '사람' }],
    zones: [
      { id: 'dev', label: '디바이스', layer: 'dev', x: 0, y: 0, w: 2, h: 2 },
      { id: 'sys', label: '시스템', layer: 'sys', x: 2.4, y: 0, w: 2, h: 2 },
      { id: 'man', label: '사람', layer: 'man', x: 4.8, y: 0, w: 2, h: 2 }
    ],
    nodes: [
      { id: 'iot', layer: 'dev', icon: 'chip', x: 1, y: 1, label: 'IoT 디바이스', desc: '배터리 부족, 연결 끊김이나 지연' },
      { id: 'data', layer: 'sys', icon: 'db', x: 3.4, y: 1, label: '수집 데이터' },
      { id: 'op', layer: 'man', icon: 'person', x: 5.8, y: 1, label: '운영자' }
    ],
    edges: [['iot', 'data'], ['data', 'op']],
    scenarios: [
      { id: 'look', label: '직접 조회', desc: '연결이 끊기면 데이터가 갱신되지 않고, 운영자가 현황을 조회해야 알 수 있었습니다.', flows: [
        { path: ['iot', 'data'], kind: 'block', every: 2600 },
        { path: ['op', 'data'], kind: 'req', back: true, delay: 800, every: 2600 }] }
    ]
  },
  devicereport: {
    title: '디바이스 이상 자동 리포트',
    layers: [{ id: 'batch', label: '배치 서버' }, { id: 'send', label: '발송' }, { id: 'man', label: '사람' }],
    zones: [
      { id: 'batch', label: '배치 서버', layer: 'batch', x: 0, y: 0, w: 6.8, h: 6.8 },
      { id: 'send', label: '발송', layer: 'send', x: 7.2, y: 1.2, w: 2, h: 4.4 },
      { id: 'man', label: '사람', layer: 'man', x: 9.6, y: 2.4, w: 2, h: 2 }
    ],
    nodes: [
      { id: 'cron', layer: 'batch', icon: 'clock', x: 1, y: 3.4, label: '주기적으로 실행' },
      { id: 'judge', layer: 'batch', icon: 'shield', x: 3.4, y: 3.4, label: '이상 판정', desc: '기존 연결 상태 판정 로직 재사용' },
      { id: 'sent', layer: 'batch', icon: 'db', x: 3.4, y: 1, label: '통보 기록', desc: '이미 알린 디바이스 상태' },
      { id: 'data', layer: 'batch', icon: 'db', x: 3.4, y: 5.8, label: '디바이스 상태', desc: '연결과 배터리 상태' },
      { id: 'group', layer: 'batch', icon: 'doc', x: 5.8, y: 3.4, label: '묶음 요약', desc: '여러 건을 묶어 요약' },
      { id: 'talk', layer: 'send', icon: 'mobile', x: 8.2, y: 2.2, label: '알림톡' },
      { id: 'mail', layer: 'send', icon: 'doc', x: 8.2, y: 4.6, label: '이메일' },
      { id: 'op', layer: 'man', icon: 'person', x: 10.6, y: 3.4, label: '운영자' }
    ],
    edges: [['cron', 'judge'], ['data', 'judge'], ['judge', 'sent'], ['judge', 'group'], ['group', 'talk'], ['group', 'mail'], ['talk', 'op'], ['mail', 'op']],
    scenarios: [
      { id: 'new', label: '새 이상 발견', desc: '이상 디바이스를 묶어서 운영자에게 먼저 알립니다.', flows: [
        { path: ['data', 'judge'], kind: 'stream', every: 3200 },
        { path: ['cron', 'judge', 'group', 'talk', 'op'], kind: 'alert', every: 3200 },
        { path: ['cron', 'judge', 'group', 'mail', 'op'], kind: 'alert', every: 3200 }] },
      { id: 'skip', label: '이미 알린 디바이스', desc: '통보 기록이 있으면 같은 디바이스를 다시 알리지 않습니다.', flows: [
        { path: ['cron', 'judge', 'sent'], kind: 'block', every: 2600 }] },
      { id: 'heal', label: '상태 회복', desc: '디바이스가 회복되면 통보 기록을 해제해, 다시 이상이 생겼을 때 알릴 수 있게 합니다.', flows: [
        { path: ['data', 'judge', 'sent'], kind: 'res', every: 2600 }] }
    ]
  },
  slowquery: {
    title: '단일 인덱스 조회',
    layers: [{ id: 'ask', label: '조회' }, { id: 'idx', label: '인덱스' }, { id: 'work', label: '읽기와 정렬' }, { id: 'out', label: '결과' }],
    zones: [
      { id: 'ask', label: '조회', layer: 'ask', x: 0, y: 0, w: 2, h: 2 },
      { id: 'idx', label: '단일 인덱스', layer: 'idx', x: 2.4, y: 0, w: 2, h: 2 },
      { id: 'work', label: '읽기와 정렬', layer: 'work', x: 4.8, y: 0, w: 4.4, h: 2 },
      { id: 'out', label: '결과', layer: 'out', x: 9.6, y: 0, w: 2, h: 2 }
    ],
    nodes: [
      { id: 'q', layer: 'ask', icon: 'server', x: 1, y: 1, label: '최신 상태 조회', desc: '특정 디바이스의 최근 상태 1건' },
      { id: 'one', layer: 'idx', icon: 'doc', x: 3.4, y: 1, label: '디바이스 번호' },
      { id: 'rows', layer: 'work', icon: 'db', x: 5.8, y: 1, label: '모든 행 읽기', desc: '해당 디바이스의 행 전체' },
      { id: 'sort', layer: 'work', icon: 'queue', x: 8.2, y: 1, label: 'filesort', desc: 'created_at, id 순으로 정렬' },
      { id: 'res', layer: 'out', icon: 'chip', x: 10.6, y: 1, label: '최신 1건' }
    ],
    edges: [['q', 'one'], ['one', 'rows'], ['rows', 'sort'], ['sort', 'res']],
    scenarios: [
      { id: 'now', label: '당시', desc: '1건을 찾으려고 해당 디바이스의 행을 모두 읽고 정렬했습니다.', flows: [
        { path: ['q', 'one', 'rows', 'sort', 'res'], kind: 'alert', every: 4000, speeds: [1, 0.4, 0.4, 1] }] },
      { id: 'later', label: '데이터가 늘면', desc: '디바이스당 쌓인 데이터가 늘면 읽고 정렬할 양도 함께 늘어납니다.', flows: [
        { path: ['q', 'one', 'rows', 'sort', 'res'], kind: 'alert', every: 8000, speeds: [1, 0.12, 0.12, 1] }] }
    ]
  },
  fastquery: {
    title: '복합 인덱스 조회',
    layers: [{ id: 'ask', label: '조회' }, { id: 'idx', label: '복합 인덱스' }],
    zones: [
      { id: 'ask', label: '조회', layer: 'ask', x: 0, y: 2.4, w: 2, h: 2 },
      { id: 'idx', label: '복합 인덱스', layer: 'idx', x: 3.6, y: 0, w: 6.8, h: 6.8 }
    ],
    nodes: [
      { id: 'q', layer: 'ask', icon: 'server', x: 1, y: 3.4, label: 'B의 최신 상태' },
      { id: 'a1', layer: 'idx', icon: 'doc', x: 4.6, y: 1, label: 'A 최신' },
      { id: 'a2', layer: 'idx', icon: 'doc', x: 7, y: 1, label: 'A 이전' },
      { id: 'a3', layer: 'idx', icon: 'doc', x: 9.4, y: 1, label: 'A 더 이전' },
      { id: 'b1', layer: 'idx', icon: 'doc', x: 4.6, y: 3.4, label: 'B 최신' },
      { id: 'b2', layer: 'idx', icon: 'doc', x: 7, y: 3.4, label: 'B 이전' },
      { id: 'b3', layer: 'idx', icon: 'doc', x: 9.4, y: 3.4, label: 'B 더 이전' },
      { id: 'c1', layer: 'idx', icon: 'doc', x: 4.6, y: 5.8, label: 'C 최신' },
      { id: 'c2', layer: 'idx', icon: 'doc', x: 7, y: 5.8, label: 'C 이전' },
      { id: 'c3', layer: 'idx', icon: 'doc', x: 9.4, y: 5.8, label: 'C 더 이전' }
    ],
    edges: [['q', 'b1']],
    scenarios: [
      { id: 'hit', label: '최신 1건', desc: '인덱스가 디바이스별 최신순으로 정렬되어 있어, 데이터가 쌓여도 B의 첫 항목 1건만 읽습니다.', flows: [
        { path: ['q', 'b1'], kind: 'req', back: true, every: 1400 }] }
    ]
  },
  onedb: {
    title: 'DB 한 대로 처리하던 구조',
    layers: [{ id: 'client', label: '클라이언트' }, { id: 'svc', label: 'ECS Fargate' }, { id: 'db', label: 'RDS MySQL' }],
    zones: [
      { id: 'client', label: '클라이언트', layer: 'client', x: 0, y: 0, w: 2, h: 4.4 },
      { id: 'svc', label: 'ECS Fargate', layer: 'svc', x: 3.6, y: 1.2, w: 2, h: 2 },
      { id: 'db', label: 'RDS MySQL', layer: 'db', x: 6, y: 1.2, w: 2, h: 2 }
    ],
    nodes: [
      { id: 'user', layer: 'client', icon: 'users', x: 1, y: 1, label: '사용자', desc: '화면 조회' },
      { id: 'iot', layer: 'client', icon: 'chip', x: 1, y: 3.4, label: 'IoT 디바이스', desc: '주기적인 데이터 전송' },
      { id: 'api', layer: 'svc', icon: 'server', stack: 2, x: 4.6, y: 2.2, label: 'NestJS API' },
      { id: 'primary', layer: 'db', icon: 'db', x: 7, y: 2.2, label: 'Primary', desc: '쓰기와 조회를 모두 처리' }
    ],
    edges: [['user', 'api'], ['iot', 'api'], ['api', 'primary']],
    scenarios: [
      { id: 'all', label: '쓰기와 조회', desc: '쓰기와 화면 조회를 DB 한 대가 모두 처리해, 쓰기 부하가 늘면 조회도 함께 느려집니다.', flows: [
        { path: ['iot', 'api', 'primary'], kind: 'signal', every: 1600 },
        { path: ['user', 'api', 'primary'], kind: 'req', back: true, every: 3200 }] }
    ]
  },
  readreplica: {
    title: '읽기와 쓰기 분리',
    layers: [{ id: 'client', label: '클라이언트' }, { id: 'svc', label: 'ECS Fargate' }, { id: 'write', label: '쓰기 DB' }, { id: 'read', label: '읽기 DB' }],
    zones: [
      { id: 'client', label: '클라이언트', layer: 'client', x: 0, y: 0, w: 2, h: 4.4 },
      { id: 'svc', label: 'ECS Fargate', layer: 'svc', x: 3.6, y: 2.4, w: 2, h: 2 },
      { id: 'write', label: '쓰기 DB', layer: 'write', x: 3.6, y: 4.8, w: 2, h: 2 },
      { id: 'read', label: '읽기 DB', layer: 'read', x: 6, y: 2.4, w: 2, h: 2 }
    ],
    nodes: [
      { id: 'iot', layer: 'client', icon: 'chip', x: 1, y: 1, label: 'IoT 디바이스' },
      { id: 'user', layer: 'client', icon: 'users', x: 1, y: 3.4, label: '사용자' },
      { id: 'api', layer: 'svc', icon: 'server', stack: 2, x: 4.6, y: 3.4, label: 'NestJS API', desc: 'Prisma에서 Replica 연결 설정' },
      { id: 'primary', layer: 'write', icon: 'db', x: 4.6, y: 5.8, label: 'Primary', desc: '쓰기와 최신 값이 필요한 조회' },
      { id: 'replica', layer: 'read', icon: 'db', x: 7, y: 3.4, label: 'Read Replica', desc: '약간의 지연을 허용하는 조회' }
    ],
    edges: [['iot', 'api'], ['user', 'api'], ['api', 'primary'], ['api', 'replica'], ['primary', 'replica']],
    scenarios: [
      { id: 'read', label: '늦어도 되는 조회', desc: '대시보드, 통계처럼 약간의 지연을 허용하는 조회만 Read Replica로 보냅니다.', flows: [
        { path: ['user', 'api', 'replica'], kind: 'req', back: true, every: 3000 }] },
      { id: 'write', label: '쓰기와 최신 조회', desc: '최신 값으로 판단해야 하는 로직과 저장 직후 다시 읽는 조회는 Primary로 보냅니다.', flows: [
        { path: ['iot', 'api', 'primary'], kind: 'signal', every: 3000 },
        { path: ['user', 'api', 'primary'], kind: 'req', back: true, delay: 1200, every: 3000 }] },
      { id: 'lag', label: '복제 지연', desc: '비동기 복제라 지연이 남습니다. 지연이 이어지면 경보를 받아 원인을 확인합니다.', flows: [
        { path: ['primary', 'replica'], kind: 'stream', every: 2400 }] }
    ]
  },
  cloudwatch: {
    title: '기존 모니터링 구조',
    layers: [{ id: 'app', label: '단일 EC2' }, { id: 'aws', label: 'AWS 기본 모니터링' }],
    zones: [
      { id: 'app', label: '단일 EC2', layer: 'app', x: 0, y: 0, w: 2, h: 2 },
      { id: 'aws', label: 'AWS 기본 모니터링', layer: 'aws', x: 2.4, y: 0, w: 6.8, h: 2 }
    ],
    nodes: [
      { id: 'api', layer: 'app', icon: 'server', x: 1, y: 1, label: 'API' },
      { id: 'cw', layer: 'aws', icon: 'cloud', x: 3.4, y: 1, label: 'CloudWatch', desc: '기본 지표와 로그' },
      { id: 'sns', layer: 'aws', icon: 'bell', x: 5.8, y: 1, label: 'SNS', desc: '경보 전달' },
      { id: 'fn', layer: 'aws', icon: 'bolt', x: 8.2, y: 1, label: 'Lambda', desc: '알림 발송' }
    ],
    edges: [['api', 'cw'], ['cw', 'sns'], ['sns', 'fn']],
    scenarios: [
      { id: 'all', label: '지표와 알림', desc: '기본 지표와 알림만 있어 세부 메트릭을 추적하거나 로그를 오래 보관하기 어려웠습니다.', flows: [
        { path: ['api', 'cw', 'sns', 'fn'], kind: 'alert', every: 3000 }] }
    ]
  },
  ec2mon: {
    title: '단일 EC2 모니터링 구조',
    layers: [{ id: 'host', label: '단일 EC2' }, { id: 'keep', label: '저장' }, { id: 'view', label: '조회' }],
    zones: [
      { id: 'host', label: '단일 EC2에서 수집', layer: 'host', x: 0, y: 0, w: 4.4, h: 4.4 },
      { id: 'keep', label: '저장', layer: 'keep', x: 4.8, y: 0, w: 4.4, h: 4.4 },
      { id: 'view', label: '조회', layer: 'view', x: 9.6, y: 1.2, w: 2, h: 2 }
    ],
    nodes: [
      { id: 'api', layer: 'host', icon: 'server', x: 1, y: 2.2, label: 'API', desc: '단일 인스턴스 Docker 환경' },
      { id: 'node', layer: 'host', icon: 'chart', x: 3.4, y: 1, label: 'node_exporter', desc: 'EC2 호스트 지표' },
      { id: 'tail', layer: 'host', icon: 'doc', x: 3.4, y: 3.4, label: 'Promtail', desc: 'EC2의 로그 파일 전달' },
      { id: 'prom', layer: 'keep', icon: 'chart', x: 5.8, y: 1, label: 'Prometheus', desc: '단기 메트릭' },
      { id: 'thanos', layer: 'keep', icon: 'bucket', x: 8.2, y: 1, label: 'Thanos, S3', desc: '메트릭 장기 보관' },
      { id: 'loki', layer: 'keep', icon: 'db', x: 5.8, y: 3.4, label: 'Loki, S3', desc: '최근 로그는 빠른 조회, 이후 S3 보관' },
      { id: 'graf', layer: 'view', icon: 'chart', x: 10.6, y: 2.2, label: 'Grafana', desc: '메트릭과 로그 통합 조회' }
    ],
    edges: [['api', 'node'], ['api', 'tail'], ['node', 'prom'], ['tail', 'loki'], ['prom', 'thanos'], ['thanos', 'graf'], ['loki', 'graf']],
    scenarios: [
      { id: 'metric', label: '메트릭', desc: '호스트 지표를 node_exporter로 모으고, Thanos가 메트릭을 S3에 올려 장기 보관합니다.', flows: [
        { path: ['api', 'node', 'prom', 'thanos', 'graf'], kind: 'stream', every: 3000 }] },
      { id: 'log', label: '로그', desc: 'Promtail이 서버의 로그 파일을 읽어 Loki로 보내고, 오래된 로그는 S3에 보관합니다.', flows: [
        { path: ['api', 'tail', 'loki', 'graf'], kind: 'stream', every: 3000 }] }
    ]
  },
  alerting: {
    title: '경보 흐름',
    layers: [{ id: 'sig', label: '신호' }, { id: 'rule', label: 'Grafana Alerting' }, { id: 'recv', label: '전달' }],
    zones: [
      { id: 'sig', label: '신호', layer: 'sig', x: 0, y: 0, w: 2, h: 4.4 },
      { id: 'rule', label: 'Grafana Alerting', layer: 'rule', x: 3.6, y: 1.2, w: 4.4, h: 2 },
      { id: 'recv', label: '전달', layer: 'recv', x: 8.4, y: 1.2, w: 2, h: 2 }
    ],
    nodes: [
      { id: 'metric', layer: 'sig', icon: 'chart', x: 1, y: 1, label: '메트릭', desc: 'Prometheus에 모은 지표' },
      { id: 'log', layer: 'sig', icon: 'db', x: 1, y: 3.4, label: '로그', desc: 'Loki에 모은 로그' },
      { id: 'limit', layer: 'rule', icon: 'shield', x: 4.6, y: 2.2, label: '임계치 확인', desc: '에러율, 슬로우 쿼리, 복제 지연 등' },
      { id: 'hold', layer: 'rule', icon: 'queue', x: 7, y: 2.2, label: '지속 시간 확인', desc: '정한 시간 동안 이어지는지 확인' },
      { id: 'team', layer: 'recv', icon: 'users', x: 9.4, y: 2.2, label: '담당 팀', desc: '팀별 라우팅' }
    ],
    edges: [['metric', 'limit'], ['log', 'limit'], ['limit', 'hold'], ['hold', 'team']],
    scenarios: [
      { id: 'send', label: '이상이 이어질 때', desc: '임계치를 넘은 상태가 정한 시간 동안 이어지면 담당 팀에 바로 알립니다.', flows: [
        { path: ['metric', 'limit', 'hold', 'team'], kind: 'alert', every: 3000 },
        { path: ['log', 'limit', 'hold', 'team'], kind: 'alert', every: 3000 }] },
      { id: 'spike', label: '단발성 스파이크', desc: '잠깐 넘었다가 돌아오면 알림을 보내지 않습니다.', flows: [
        { path: ['metric', 'limit', 'hold'], kind: 'block', every: 3000 }] }
    ]
  },
  observe: {
    title: 'ECS 전환 후 수집 구조',
    layers: [{ id: 'src', label: '수집 대상' }, { id: 'exp', label: '지표 수집' }, { id: 'metric', label: '메트릭' }, { id: 'log', label: '로그' }, { id: 'view', label: '조회' }, { id: 'front', label: '프론트엔드' }],
    zones: [
      { id: 'src', label: '수집 대상', layer: 'src', x: 0, y: 0, w: 2, h: 4.4 },
      { id: 'exp', label: '지표 수집', layer: 'exp', x: 2.4, y: 0, w: 2, h: 2 },
      { id: 'metric', label: '메트릭', layer: 'metric', x: 4.8, y: 2.4, w: 4.4, h: 2 },
      { id: 'log', label: '로그', layer: 'log', x: 2.4, y: 4.8, w: 6.8, h: 2 },
      { id: 'view', label: '조회', layer: 'view', tone: 'group', x: 9.6, y: 2.4, w: 2, h: 2 },
      { id: 'front', label: '프론트엔드', layer: 'front', x: 7.2, y: 7.2, w: 4.4, h: 2 }
    ],
    nodes: [
      { id: 'db', layer: 'src', icon: 'db', x: 1, y: 1, label: 'RDS, Redis' },
      { id: 'ecs', layer: 'src', icon: 'server', stack: 2, x: 1, y: 3.4, label: 'API (ECS)', desc: '요청별 메트릭과 JSON 로그' },
      { id: 'exp', layer: 'exp', icon: 'chart', x: 3.4, y: 1, label: 'Exporter', desc: 'CloudWatch와 MySQL 지표를 Prometheus 형식으로 노출' },
      { id: 'prom', layer: 'metric', icon: 'chart', x: 5.8, y: 3.4, label: 'Prometheus', desc: '단기 메트릭' },
      { id: 'thanos', layer: 'metric', icon: 'bucket', x: 8.2, y: 3.4, label: 'Thanos, S3', desc: '메트릭 장기 보관과 조회' },
      { id: 'fire', layer: 'log', icon: 'bolt', x: 3.4, y: 5.8, label: 'FireLens', desc: '컨테이너 로그 전달' },
      { id: 'loki', layer: 'log', icon: 'db', x: 5.8, y: 5.8, label: 'Loki', desc: '로그 저장과 빠른 조회' },
      { id: 's3l', layer: 'log', icon: 'bucket', x: 8.2, y: 5.8, label: 'S3 로그', desc: '오래된 로그 저비용 보관' },
      { id: 'graf', layer: 'view', icon: 'chart', x: 10.6, y: 3.4, label: 'Grafana', desc: '메트릭과 로그 통합 조회' },
      { id: 'web', layer: 'front', icon: 'browser', x: 8.2, y: 8.2, label: '브라우저' },
      { id: 'sentry', layer: 'front', icon: 'bell', x: 10.6, y: 8.2, label: 'Sentry', desc: '오류와 성능 추적' }
    ],
    edges: [['db', 'exp'], ['exp', 'prom'], ['ecs', 'prom'], ['prom', 'thanos'], ['thanos', 'graf'], ['ecs', 'fire'], ['fire', 'loki'], ['loki', 's3l'], ['loki', 'graf'], ['web', 'sentry']],
    scenarios: [
      { id: 'metric', label: '메트릭', desc: 'API와 Exporter가 노출한 지표를 Prometheus가 모으고, Thanos가 메트릭을 S3에 올려 장기 보관합니다.', flows: [
        { path: ['ecs', 'prom', 'thanos', 'graf'], kind: 'stream', every: 3000 },
        { path: ['db', 'exp', 'prom'], kind: 'stream', every: 3000 }] },
      { id: 'log', label: '로그', desc: '컨테이너 로그를 FireLens가 Loki로 보내고, 오래된 로그는 S3에 보관합니다.', flows: [
        { path: ['ecs', 'fire', 'loki', 'graf'], kind: 'stream', every: 3000 },
        { path: ['loki', 's3l'], kind: 'signal', delay: 1500, every: 3000 }] },
      { id: 'front', label: '프론트엔드 오류', desc: '브라우저 오류와 성능 정보는 Sentry로 따로 모읍니다.', flows: [
        { path: ['web', 'sentry'], kind: 'alert', every: 2000 }] }
    ]
  },
  before: {
    title: '전환 전 구조',
    layers: [{ id: 'client', label: '클라이언트' }, { id: 'srv', label: '단일 서버' }, { id: 'asset', label: '이미지' }],
    zones: [
      { id: 'client', label: '클라이언트', layer: 'client', x: 0, y: 0, w: 2, h: 2 },
      { id: 'srv', label: '단일 서버 (Docker)', layer: 'srv', x: 2.4, y: 0, w: 4.4, h: 4.4 },
      { id: 'asset', label: '이미지', layer: 'asset', x: 7.2, y: 0, w: 2, h: 2 }
    ],
    nodes: [
      { id: 'user', layer: 'client', icon: 'users', x: 1, y: 1, label: '클라이언트' },
      { id: 'nginx', layer: 'srv', icon: 'shield', x: 3.4, y: 1, label: 'Nginx', desc: '정적 파일 서빙, API 요청 전달' },
      { id: 'app', layer: 'srv', icon: 'server', x: 5.8, y: 1, label: 'NestJS' },
      { id: 'files', layer: 'srv', icon: 'doc', x: 3.4, y: 3.4, label: '프론트 파일' },
      { id: 's3', layer: 'asset', icon: 'bucket', x: 8.2, y: 1, label: 'S3', desc: '이미지 저장' }
    ],
    edges: [['user', 'nginx'], ['nginx', 'app'], ['nginx', 'files'], ['app', 's3']],
    scenarios: [
      { id: 'all', label: '전체 요청', desc: '이미지만 S3에 두고, 프론트엔드 파일과 API 요청은 서버 한 대가 모두 처리했습니다.', flows: [
        { path: ['user', 'nginx', 'app'], kind: 'req', back: true, every: 2600 },
        { path: ['nginx', 'files'], kind: 'req', back: true, delay: 900, every: 2600 }] }
    ]
  },
  usecase: {
    title: '요청 처리 흐름',
    layers: [{ id: 'ext', label: '외부 요청' }, { id: 'adapter', label: 'Interface Adapters' }, { id: 'core', label: 'Application Core' }, { id: 'infra', label: 'External Infrastructure' }],
    zones: [
      { id: 'ext', label: '외부 요청', layer: 'ext', x: 0, y: 0, w: 2, h: 2 },
      { id: 'adapter', label: 'Interface Adapters', layer: 'adapter', x: 2.4, y: 0, w: 2, h: 4.4 },
      { id: 'core', label: 'Application Core', layer: 'core', x: 4.8, y: 0, w: 2, h: 4.4 },
      { id: 'infra', label: 'External Infrastructure', layer: 'infra', x: 2.4, y: 4.8, w: 4.4, h: 2 }
    ],
    nodes: [
      { id: 'http', layer: 'ext', icon: 'browser', x: 1, y: 1, label: 'HTTP 요청' },
      { id: 'ctrl', layer: 'adapter', icon: 'server', x: 3.4, y: 1, label: 'Controller' },
      { id: 'uc', layer: 'core', icon: 'doc', x: 5.8, y: 1, label: 'UseCase', desc: '사용자의 의도별로 구분' },
      { id: 'ds', layer: 'core', icon: 'chip', x: 5.8, y: 3.4, label: 'DomainService', desc: '핵심 비즈니스 로직' },
      { id: 'repo', layer: 'adapter', icon: 'doc', x: 3.4, y: 3.4, label: 'Prisma Client', desc: 'DB 접근' },
      { id: 'engine', layer: 'infra', icon: 'bolt', x: 3.4, y: 5.8, label: 'Prisma Engine' },
      { id: 'db', layer: 'infra', icon: 'db', x: 5.8, y: 5.8, label: 'Database' }
    ],
    edges: [['http', 'ctrl'], ['ctrl', 'uc'], ['uc', 'ds'], ['ds', 'repo'], ['repo', 'engine'], ['engine', 'db']],
    scenarios: [
      { id: 'req', label: '요청과 응답', desc: 'UseCase는 사용자의 의도별로 나누고, 핵심 로직은 DomainService에 모읍니다. 응답은 같은 경로로 돌아옵니다.', flows: [
        { path: ['http', 'ctrl', 'uc', 'ds', 'repo', 'engine', 'db'], kind: 'req', back: true, every: 5000 }] }
    ]
  }
};

// 접힌 상세 안에 있어 펼칠 때 그린다
document.querySelectorAll('[data-diagram]').forEach((box) => {
  const draw = () => {
    if (box.childElementCount) return;
    const data = DIAGRAMS[box.dataset.diagram];
    box.innerHTML = '<div class="tabs"></div><div class="host"></div><p aria-live="polite"></p>';
    const [tabs, host, text] = box.children;
    const diagram = VanillaArch.create(host, data, { ariaLabel: box.getAttribute('aria-label'), font: getComputedStyle(document.body).fontFamily });
    const show = (scenario) => {
      diagram.setScenario(scenario.id);
      text.textContent = scenario.desc;
      for (const b of tabs.children) b.setAttribute('aria-pressed', b.textContent === scenario.label);
    };
    if (data.scenarios.length > 1) for (const scenario of data.scenarios) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = scenario.label;
      button.onclick = () => show(scenario);
      tabs.append(button);
    }
    show(data.scenarios[0]);
  };
  box.closest('details').addEventListener('toggle', draw);
});
