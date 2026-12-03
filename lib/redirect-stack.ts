import * as cdk from 'aws-cdk-lib';

import {
  aws_route53_targets as targets,
  aws_certificatemanager as acm,
  aws_route53 as route53,
  aws_cloudfront as cloudfront,
  aws_cloudfront_origins as cloudfront_origins,
} from 'aws-cdk-lib';
import { Construct } from 'constructs';

export interface RedirectProps extends cdk.StackProps {
  // The zone whose names are redirected
  zone: string;
  hostedZoneId: string;
  // The name the requests are redirected to
  target: string;
}

// Redirects every request for the names of a zone to another name. For a zone
// the site had before.
export class RedirectStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props: RedirectProps) {
    super(scope, id, props);

    const zone = route53.PublicHostedZone.fromHostedZoneAttributes(this, 'Zone', { zoneName: props.zone, hostedZoneId: props.hostedZoneId });

    const certificate = new acm.Certificate(this, 'Certificate', {
      domainName: zone.zoneName,
      subjectAlternativeNames: ['www.'+zone.zoneName],
      validation: acm.CertificateValidation.fromDns(zone),
    });

    // The path is kept and the query string is dropped
    const redirect = new cloudfront.Function(this, 'Redirect', {
      runtime: cloudfront.FunctionRuntime.JS_2_0,
      code: cloudfront.FunctionCode.fromInline([
        'function handler(event) {',
        '  return {',
        '    statusCode: 301,',
        '    statusDescription: \'Moved Permanently\',',
        `    headers: { location: { value: ${JSON.stringify('https://'+props.target)} + event.request.uri } },`,
        '  };',
        '}',
      ].join('\n')),
    });

    const distribution = new cloudfront.Distribution(this, 'Distribution', {
      certificate,
      domainNames: [zone.zoneName, 'www.'+zone.zoneName],
      defaultBehavior: {
        // Never asked for anything: the function answers every request
        origin: new cloudfront_origins.HttpOrigin(props.target),
        viewerProtocolPolicy: cloudfront.ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
        functionAssociations: [
          { function: redirect, eventType: cloudfront.FunctionEventType.VIEWER_REQUEST },
        ],
      },
    });

    const target = route53.RecordTarget.fromAlias(new targets.CloudFrontTarget(distribution));
    new route53.ARecord(this, 'ApexAliasRecord', { target, zone });
    new route53.AaaaRecord(this, 'ApexAliasRecordIpv6', { target, zone });

    new route53.ARecord(this, 'AliasRecord', { recordName: 'www', target, zone });
    new route53.AaaaRecord(this, 'AliasRecordIpv6', { recordName: 'www', target, zone });
  }
}
