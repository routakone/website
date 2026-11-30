import { WebsiteStage } from '../lib/website-stage';
import { templateOf, testApp, testEnv } from './env';

const app = testApp();
const stage = new WebsiteStage(app, 'test', testEnv);

test('website', () => {
  expect(templateOf(stage.website)).toMatchSnapshot();
});
