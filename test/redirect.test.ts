import { RedirectStack } from '../lib/redirect-stack';
import { WebsiteStage } from '../lib/website-stage';
import { templateOf, testApp, testEnv } from './env';

const app = testApp();
const stage = new WebsiteStage(app, 'test', {
  ...testEnv,
  redirectZone: 'old.test',
  redirectHostedZoneId: 'oldTestId',
});

test('redirect', () => {
  const redirect = stage.node.findChild('RedirectStack') as RedirectStack;
  expect(redirect.dependencies).toContain(stage.website);
  expect(templateOf(redirect)).toMatchSnapshot();
});
