import { Template } from 'aws-cdk-lib/assertions';
import { WebsiteStage } from '../lib/website-stage';
import { testApp, testEnv } from './env';

const app = testApp();
const stage = new WebsiteStage(app, 'test', testEnv);

test('website', () => {
  const template = Template.fromStack(stage.website);
  expect(template.toJSON()).toMatchSnapshot();
});
