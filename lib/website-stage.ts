import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import { WebsiteStack } from './website-stack';

export interface WebsiteStageProps extends cdk.StageProps {
  zone: string;
  hostedZoneId: string;
  email: string;
}

export class WebsiteStage extends cdk.Stage {
  public readonly website: WebsiteStack;

  constructor(scope: Construct, id: string, props: WebsiteStageProps) {
    super(scope, id, props);

    if (!props.env) {
      throw new Error('env needs to be defined');
    }
    const env = props.env;

    this.website = new WebsiteStack(this, 'WebsiteStack', {
      env: { account: env.account, region: 'us-east-1' },
      zone: props.zone,
      hostedZoneId: props.hostedZoneId,
      email: props.email,
    });
  }
}
