import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import { RedirectStack } from './redirect-stack';
import { WebsiteStack } from './website-stack';

export interface WebsiteStageProps extends cdk.StageProps {
  zone: string;
  hostedZoneId: string;
  email: string;
  // A zone the site had before. Its names are redirected to the site.
  redirectZone?: string;
  redirectHostedZoneId?: string;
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

    if (props.redirectZone && props.redirectHostedZoneId) {
      const redirect = new RedirectStack(this, 'RedirectStack', {
        env: { account: env.account, region: 'us-east-1' },
        zone: props.redirectZone,
        hostedZoneId: props.redirectHostedZoneId,
        target: props.zone,
      });
      // The site has to give up the names before they can be taken here
      redirect.addStackDependency(this.website);
    }
  }
}
