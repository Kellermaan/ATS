import { useEffect, useState } from 'react';
import { Card, Row, Col, Statistic } from 'antd';
import {
  TeamOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  CloseCircleOutlined,
} from '@ant-design/icons';
import api from '../api';
import { STAGE_LABELS } from '../constants';

export default function Dashboard() {
  const [summary, setSummary] = useState<Record<string, number>>({});

  useEffect(() => {
    api.get('/candidates/stages-summary').then((res) => setSummary(res.data));
  }, []);

  const total = Object.values(summary).reduce((a, b) => a + b, 0);
  const inProcess =
    (summary.screening || 0) +
    (summary.interview_1 || 0) +
    (summary.interview_2 || 0) +
    (summary.interview_3 || 0) +
    (summary.offer || 0);

  return (
    <div>
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title="候选人总数" value={total} prefix={<TeamOutlined />} />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="进行中"
              value={inProcess}
              prefix={<ClockCircleOutlined />}
              valueStyle={{ color: '#1677ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="已入职"
              value={summary.hired || 0}
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="已拒绝"
              value={summary.rejected || 0}
              prefix={<CloseCircleOutlined />}
              valueStyle={{ color: '#ff4d4f' }}
            />
          </Card>
        </Col>
      </Row>

      <Card title="各阶段分布" style={{ marginTop: 24 }}>
        <Row gutter={[16, 16]}>
          {Object.entries(STAGE_LABELS).map(([key, label]) => (
            <Col xs={12} sm={8} md={6} lg={3} key={key}>
              <Statistic title={label} value={summary[key] || 0} />
            </Col>
          ))}
        </Row>
      </Card>
    </div>
  );
}
