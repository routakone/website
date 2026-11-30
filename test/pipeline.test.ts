import { PipelineStack } from '../lib/pipeline';
import { templateOf, testApp, testEnv } from './env';

const app = testApp();

test('pipeline', () => {
  const props = {
    ...testEnv,
    name: 'testname',
    repo: 'owner/testrepo',
    branch: 'testbranch',
    connectionArn: 'testconnectionarn',
    pubkey: 'testpubkey',
  };
  const stack = new PipelineStack(app, 'test', props);
  expect(templateOf(stack)).toMatchSnapshot();

  //   template.hasResourceProperties('AWS::SQS::Queue', {
  //     VisibilityTimeout: 300
  //   });
});
