import { PipelineStage } from '../types';

export const STAGE_LABELS: Record<PipelineStage, string> = {
  applied: '已投递',
  screening: '简历筛选',
  interview_1: '一面',
  interview_2: '二面',
  interview_3: '三面',
  offer: 'Offer',
  hired: '已入职',
  rejected: '已拒绝',
};

export const STAGE_COLORS: Record<PipelineStage, string> = {
  applied: 'default',
  screening: 'processing',
  interview_1: 'blue',
  interview_2: 'cyan',
  interview_3: 'geekblue',
  offer: 'orange',
  hired: 'green',
  rejected: 'red',
};

export const EVALUATION_DIMENSIONS = [
  '技术能力',
  '沟通能力',
  '团队协作',
  '学习能力',
  '问题解决',
  '领导力',
  '文化匹配',
  '专业知识',
];
