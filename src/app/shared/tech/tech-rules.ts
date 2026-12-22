/**
 * Which logo to show next to a technology name (skills, chips, case studies).
 * First match wins, so put specific rules before general ones ("Spring Boot" before "Spring").
 *
 * - 'si:<slug>'  a brand logo from Simple Icons (CC0). After adding a new slug run
 *                `node scripts/build-tech-icons.mjs` to copy its path into tech-icons.generated.ts.
 * - '<name>'     a neutral line icon from shared/icon.component.ts, for brands Simple Icons
 *                does not carry (AWS, DynamoDB, Harness, IBM MQ…) or for general skills.
 */
export const TECH_RULES: readonly (readonly [string, string])[] = [
  // Languages & frameworks
  ['spring ?boot', 'si:springboot'],
  ['spring security', 'si:springsecurity'],
  ['\\bspring\\b', 'si:spring'],
  ['quarkus', 'si:quarkus'],
  ['javascript', 'si:javascript'],
  ['typescript', 'si:typescript'],
  ['\\bjava\\b', 'si:openjdk'],
  ['hibernate', 'si:hibernate'],
  ['next\\.?js', 'si:nextdotjs'],
  ['\\breact\\b', 'si:react'],
  ['angular', 'si:angular'],
  ['tailwind', 'si:tailwindcss'],
  ['flutter', 'si:flutter'],
  ['\\bdart\\b', 'si:dart'],
  ['python', 'si:python'],
  ['graalvm|reactive', 'zap'],

  // AI
  ['ollama|llama', 'si:ollama'],
  ['gemini', 'si:googlegemini'],
  ['copilot', 'si:githubcopilot'],
  ['langchain', 'si:langchain'],
  ['claude|anthropic', 'si:anthropic'],
  ['\\bllm\\b|prompt|\\bai\\b|genai', 'sparkles'],

  // Messaging & integration
  ['kafka', 'si:apachekafka'],
  ['rabbitmq', 'si:rabbitmq'],
  ['\\bsap\\b', 'si:sap'],
  ['openapi|rest api', 'si:openapiinitiative'],
  ['swagger', 'si:swagger'],
  ['telegram', 'si:telegram'],
  ['gmail', 'si:gmail'],
  ['ibm mq|\\bmq\\b|camel|event-driven|messag', 'send'],
  ['manhattan|wms', 'box'],

  // Cloud & DevOps
  ['google cloud|\\bgcp\\b|\\bgke\\b', 'si:googlecloud'],
  ['kubernetes|\\bk8s\\b', 'si:kubernetes'],
  ['\\bhelm\\b', 'si:helm'],
  ['terraform', 'si:terraform'],
  ['docker', 'si:docker'],
  ['jenkins', 'si:jenkins'],
  ['github actions', 'si:githubactions'],
  ['vercel', 'si:vercel'],
  ['firebase', 'si:firebase'],
  ['\\baws\\b|amazon web services|lambda|\\becs\\b', 'cloud'],
  ['harness', 'rocket'],

  // Security
  ['keycloak', 'si:keycloak'],
  ['\\bjwt\\b|json web token', 'si:jsonwebtokens'],
  ['vault', 'si:vault'],
  ['sonar', 'si:sonarqubeserver'],
  ['oauth|oidc|\\bwiz\\b|security|resilience', 'shield'],

  // Data
  ['postgres', 'si:postgresql'],
  ['mysql', 'si:mysql'],
  ['mongo', 'si:mongodb'],
  ['redis', 'si:redis'],
  ['cassandra', 'si:apachecassandra'],
  ['sqlite|drift', 'si:sqlite'],
  ['elasticsearch', 'si:elasticsearch'],
  ['dynamo|database|\\bsql\\b|\\bjpa\\b', 'database'],

  // Observability & testing
  ['opentelemetry', 'si:opentelemetry'],
  ['dynatrace', 'si:dynatrace'],
  ['prometheus', 'si:prometheus'],
  ['grafana', 'si:grafana'],
  ['splunk', 'si:splunk'],
  ['pagerduty', 'si:pagerduty'],
  ['junit', 'si:junit5'],
  ['signalfx|tracing|observab|monitor', 'activity'],
  ['mockito|playwright|testing', 'check'],

  // Tools
  ['github', 'si:github'],
  ['\\bgit\\b', 'si:git'],
  ['maven', 'si:apachemaven'],
  ['gradle', 'si:gradle'],
  ['jira', 'si:jira'],
  ['riverpod', 'layers'],

  // Architecture & leadership
  ['microservice|architecture|gateway|technical design', 'layers'],
  ['leadership|mentor|stakeholder', 'users'],
  ['code review', 'code'],
  ['agile|scrum', 'repeat'],
  ['network|tcp', 'globe'],
];
