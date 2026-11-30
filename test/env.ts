import * as fs from 'fs';
import * as path from 'path';
import * as cdk from 'aws-cdk-lib';
import { Template } from 'aws-cdk-lib/assertions';
import { WebsiteStageProps } from '../lib/website-stage';

export const testEnv: WebsiteStageProps = {
  env: {
    account: '12345',
    region: 'eu-north-1',
  },
  zone: 'test',
  hostedZoneId: 'testId',
  email: 'test@test.test',
};

// The cdk cli passes the feature flags of cdk.json to the app. Do the same in
// the tests so that the snapshots match what is deployed.
export function testApp(): cdk.App {
  const cdkJson = JSON.parse(
    fs.readFileSync(path.join(__dirname, '..', 'cdk.json'), { encoding: 'utf-8' }),
  ) as { context: Record<string, unknown> };
  return new cdk.App({ context: cdkJson.context });
}

// Asset hashes change with every site content or cdk update. Keep them out of
// the snapshots so that the pipeline tests do not fail because of them.
export function templateOf(stack: cdk.Stack): unknown {
  const json = JSON.stringify(Template.fromStack(stack).toJSON());
  return JSON.parse(
    json
      .replace(/[a-f0-9]{64}/g, '<asset-hash>')
      // Publishing destination id: <asset-hash>:<account>-<region>-<hash>
      .replace(/(<asset-hash>:[\w-]+-)[a-f0-9]{8}\b/g, '$1<hash>'),
  );
}
