import * as cdk from 'aws-cdk-lib';
import { Template } from 'aws-cdk-lib/assertions';
import { WebsiteStage } from '../lib/website-stage';
import { testEnv } from './env';

const app = new cdk.App();
const stage = new WebsiteStage(app, 'test', testEnv);

test('website', () => {
  const template = Template.fromStack(stage.website);
  expect(template.toJSON()).toMatchSnapshot();
});
