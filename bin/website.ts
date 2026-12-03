#!/usr/bin/env node
import 'source-map-support/register';
import * as fs from 'fs';
import { SSMClient, GetParameterCommand, GetParameterCommandOutput } from '@aws-sdk/client-ssm';
import * as cdk from 'aws-cdk-lib';
import * as yaml from 'js-yaml';
import { PipelineStack, PipelineStackProps } from '../lib/pipeline';

interface Config {
  name: string;
}

// The contents of the ssm parameter, see config.yaml.template
type SsmConfig = Pick<PipelineStackProps, 'zone' | 'hostedZoneId' | 'repo' | 'branch' | 'email' | 'connectionArn' | 'pubkey' | 'redirectZone' | 'redirectHostedZoneId'>;

// CommonJS requirement
async function main() {
  const app = new cdk.App();

  const env = { account: process.env.CDK_DEFAULT_ACCOUNT, region: process.env.CDK_DEFAULT_REGION };
  if (!env.account) {
    throw new Error('Default account needs to be defined');
  }
  if (!env.region) {
    throw new Error('Default region needs to be defined');
  }

  const localconfig: Config = yaml.load(fs.readFileSync('env/main.yaml', { encoding: 'utf-8' })) as Config;
  if (!localconfig.name) {
    throw new Error('Name variable missing.');
  }

  const ssm = new SSMClient({ region: env.region });
  const ssmCmd = new GetParameterCommand({
    Name: `/${localconfig.name}/config.yaml`,
  });
  const ssmOut: GetParameterCommandOutput = await ssm.send(ssmCmd);
  console.log(`Using config version ${ssmOut.Parameter!.Version!}`);
  const config = yaml.load(ssmOut.Parameter!.Value!) as Partial<SsmConfig>;
  if (!config.zone) {
    throw new Error('Zone variable missing.');
  }
  if (!config.hostedZoneId) {
    throw new Error('HostedZoneId variable missing.');
  }
  if (!config.repo) {
    throw new Error('Repo variable missing.');
  }
  if (!config.branch) {
    throw new Error('Branch variable missing.');
  }
  if (!config.email) {
    throw new Error('Email variable missing.');
  }
  if (!config.connectionArn) {
    throw new Error('ConnectionArn variable missing.');
  }
  if (!config.pubkey) {
    throw new Error('Pubkey variable missing.');
  }
  if (!config.redirectZone !== !config.redirectHostedZoneId) {
    throw new Error('RedirectZone and redirectHostedZoneId need each other.');
  }

  // Pass only the known keys so that the parameter cannot set other stack props
  const pipeline = new PipelineStack(app, localconfig.name, {
    name: localconfig.name,
    env,
    zone: config.zone,
    hostedZoneId: config.hostedZoneId,
    repo: config.repo,
    branch: config.branch,
    email: config.email,
    connectionArn: config.connectionArn,
    pubkey: config.pubkey,
    redirectZone: config.redirectZone,
    redirectHostedZoneId: config.redirectHostedZoneId,
  });

  cdk.Tags.of(pipeline).add('Project', localconfig.name);

  app.synth();
}

void main();
