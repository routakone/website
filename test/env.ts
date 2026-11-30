import * as fs from 'fs';
import * as path from 'path';
import * as cdk from 'aws-cdk-lib';
import { WebsiteProps } from '../lib/website-stage';

export const testEnv: WebsiteProps = {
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
