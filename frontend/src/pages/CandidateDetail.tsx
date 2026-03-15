import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Card, Descriptions, Tag, Tabs, Button, Space, Select, message,
  Timeline, Rate, Form, Input, Modal, Table, Popconfirm, Divider,
} from 'antd';
import {
  ArrowLeftOutlined, DeleteOutlined, PlusOutlined, EditOutlined,
} from '@ant-design/icons';
import api from '../api';
import { Candidate, Evaluation, Interview, PipelineStage } from '../types';
import { STAGE_LABELS, STAGE_COLORS, EVALUATION_DIMENSIONS } from '../constants';

export default function CandidateDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [candidate, setCandidate] = useState<Candidate | null>(null);
  const [evaluations, setEvaluations] = useState<Evaluation[]>([]);
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [evalModalOpen, setEvalModalOpen] = useState(false);
  const [interviewModalOpen, setInterviewModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [evalForm] = Form.useForm();
  const [interviewForm] = Form.useForm();
  const [editForm] = Form.useForm();

  const fetchCandidate = () => {
    api.get(`/candidates/${id}`).then((res) => setCandidate(res.data));
  };
  const fetchEvaluations = () => {
    api.get(`/evaluations/candidate/${id}`).then((res) => setEvaluations(res.data));
  };
  const fetchInterviews = () => {
    api.get(`/interviews/candidate/${id}`).then((res) => setInterviews(res.data));
  };

  useEffect(() => {
    fetchCandidate();
    fetchEvaluations();
    fetchInterviews();
  }, [id]);

  const handleStageChange = async (stage: PipelineStage) => {
    await api.patch(`/candidates/${id}/stage?stage=${stage}`);
    message.success('状态已更新');
    fetchCandidate();
  };

  const handleAddEvaluation = async (values: any) => {
    await api.post('/evaluations/', { ...values, candidate_id: Number(id) });
    message.success('评估已添加');
    setEvalModalOpen(false);
    evalForm.resetFields();
    fetchEvaluations();
  };

  const handleDeleteEvaluation = async (evalId: number) => {
    await api.delete(`/evaluations/${evalId}`);
    message.success('评估已删除');
    fetchEvaluations();
  };

  const handleAddInterview = async (values: any) => {
    await api.post('/interviews/', { ...values, candidate_id: Number(id) });
    message.success('面试记录已添加');
    setInterviewModalOpen(false);
    interviewForm.resetFields();
    fetchInterviews();
  };

  const handleUpdateInterview = async (interviewId: number, data: any) => {
    await api.put(`/interviews/${interviewId}`, data);
    message.success('面试记录已更新');
    fetchInterviews();
  };

  const handleDeleteInterview = async (interviewId: number) => {
    await api.delete(`/interviews/${interviewId}`);
    message.success('面试记录已删除');
    fetchInterviews();
  };

  const handleEditCandidate = async (values: any) => {
    await api.put(`/candidates/${id}`, values);
    message.success('信息已更新');
    setEditModalOpen(false);
    fetchCandidate();
  };

  const handleDelete = async () => {
    await api.delete(`/candidates/${id}`);
    message.success('候选人已删除');
    navigate('/candidates');
  };

  if (!candidate) return null;

  const interviewColumns = [
    { title: '轮次', dataIndex: 'round', key: 'round', render: (v: number) => `第${v}轮` },
    { title: '面试官', dataIndex: 'interviewer', key: 'interviewer' },
    {
      title: '面试方式',
      dataIndex: 'interview_type',
      key: 'interview_type',
      render: (v: string) =>
        ({ phone: '电话', video: '视频', onsite: '现场' })[v] || v,
    },
    {
      title: '面试时间',
      dataIndex: 'interview_date',
      key: 'interview_date',
      render: (v: string) => (v ? new Date(v).toLocaleString('zh-CN') : '-'),
    },
    {
      title: '结果',
      dataIndex: 'result',
      key: 'result',
      render: (v: string) => {
        const map: Record<string, { color: string; text: string }> = {
          pending: { color: 'default', text: '待定' },
          pass: { color: 'green', text: '通过' },
          fail: { color: 'red', text: '未通过' },
        };
        const item = map[v] || { color: 'default', text: v };
        return <Tag color={item.color}>{item.text}</Tag>;
      },
    },
    { title: '反馈', dataIndex: 'feedback', key: 'feedback', ellipsis: true },
    {
      title: '操作',
      key: 'actions',
      render: (_: any, record: Interview) => (
        <Space>
          <Select
            size="small"
            value={record.result}
            style={{ width: 90 }}
            onChange={(val) => handleUpdateInterview(record.id, { result: val })}
            options={[
              { value: 'pending', label: '待定' },
              { value: 'pass', label: '通过' },
              { value: 'fail', label: '未通过' },
            ]}
          />
          <Popconfirm title="确定删除？" onConfirm={() => handleDeleteInterview(record.id)}>
            <Button size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const tabItems = [
    {
      key: 'info',
      label: '基本信息',
      children: (
        <div>
          <Descriptions bordered column={2}>
            <Descriptions.Item label="姓名">{candidate.name}</Descriptions.Item>
            <Descriptions.Item label="邮箱">{candidate.email || '-'}</Descriptions.Item>
            <Descriptions.Item label="电话">{candidate.phone || '-'}</Descriptions.Item>
            <Descriptions.Item label="性别">{candidate.gender || '-'}</Descriptions.Item>
            <Descriptions.Item label="出生日期">{candidate.birth_date || '-'}</Descriptions.Item>
            <Descriptions.Item label="应聘职位">{candidate.applied_position || '-'}</Descriptions.Item>
            <Descriptions.Item label="来源">{candidate.source || '-'}</Descriptions.Item>
            <Descriptions.Item label="简历">
              {candidate.resume_file_path ? (
                <a href={`/uploads/${candidate.resume_file_path}`} target="_blank" rel="noreferrer">
                  查看简历
                </a>
              ) : '-'}
            </Descriptions.Item>
          </Descriptions>

          <Divider orientation="left">技能</Divider>
          <Space wrap>
            {candidate.skills?.length > 0
              ? candidate.skills.map((s, i) => <Tag key={i} color="blue">{s}</Tag>)
              : <span style={{ color: '#999' }}>暂无</span>}
          </Space>

          <Divider orientation="left">教育经历</Divider>
          {candidate.education?.length > 0 ? (
            <Timeline
              items={candidate.education.map((e, i) => ({
                key: i,
                children: (
                  <div>
                    <strong>{e.school}</strong> - {e.major} ({e.degree})
                    <br />
                    <span style={{ color: '#999' }}>{e.start} ~ {e.end}</span>
                  </div>
                ),
              }))}
            />
          ) : <span style={{ color: '#999' }}>暂无</span>}

          <Divider orientation="left">工作经历</Divider>
          {candidate.work_experience?.length > 0 ? (
            <Timeline
              items={candidate.work_experience.map((w, i) => ({
                key: i,
                children: (
                  <div>
                    <strong>{w.company}</strong> - {w.title}
                    <br />
                    <span style={{ color: '#999' }}>{w.start} ~ {w.end}</span>
                    {w.description && <p>{w.description}</p>}
                  </div>
                ),
              }))}
            />
          ) : <span style={{ color: '#999' }}>暂无</span>}

          {candidate.self_introduction && (
            <>
              <Divider orientation="left">自我介绍</Divider>
              <p>{candidate.self_introduction}</p>
            </>
          )}
        </div>
      ),
    },
    {
      key: 'evaluations',
      label: `评估 (${evaluations.length})`,
      children: (
        <div>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => setEvalModalOpen(true)}
            style={{ marginBottom: 16 }}
          >
            添加评估
          </Button>
          {evaluations.map((ev) => (
            <Card key={ev.id} size="small" style={{ marginBottom: 8 }}>
              <Space style={{ width: '100%', justifyContent: 'space-between' }}>
                <div>
                  <Tag color="blue">{ev.dimension}</Tag>
                  <Rate disabled value={ev.score / 2} allowHalf />
                  <span style={{ marginLeft: 8 }}>{ev.score}/10</span>
                </div>
                <Popconfirm title="确定删除？" onConfirm={() => handleDeleteEvaluation(ev.id)}>
                  <Button size="small" danger icon={<DeleteOutlined />} />
                </Popconfirm>
              </Space>
              {ev.comments && <p style={{ margin: '8px 0 0', color: '#666' }}>{ev.comments}</p>}
              <div style={{ color: '#999', fontSize: 12, marginTop: 4 }}>
                评估人: {ev.evaluator || '-'} | {new Date(ev.created_at).toLocaleString('zh-CN')}
              </div>
            </Card>
          ))}
          {evaluations.length === 0 && <span style={{ color: '#999' }}>暂无评估记录</span>}
        </div>
      ),
    },
    {
      key: 'interviews',
      label: `面试 (${interviews.length})`,
      children: (
        <div>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => setInterviewModalOpen(true)}
            style={{ marginBottom: 16 }}
          >
            添加面试记录
          </Button>
          <Table
            rowKey="id"
            columns={interviewColumns}
            dataSource={interviews}
            pagination={false}
          />
        </div>
      ),
    },
    {
      key: 'pipeline',
      label: '流程追踪',
      children: (
        <div>
          <Descriptions bordered column={1}>
            <Descriptions.Item label="当前阶段">
              <Tag color={STAGE_COLORS[candidate.stage]} style={{ fontSize: 14, padding: '4px 12px' }}>
                {STAGE_LABELS[candidate.stage]}
              </Tag>
            </Descriptions.Item>
          </Descriptions>
          <Divider />
          <Timeline
            items={Object.entries(STAGE_LABELS)
              .filter(([key]) => key !== 'rejected')
              .map(([key, label]) => {
                const stageOrder = ['applied', 'screening', 'interview_1', 'interview_2', 'interview_3', 'offer', 'hired'];
                const currentIdx = stageOrder.indexOf(candidate.stage);
                const thisIdx = stageOrder.indexOf(key);
                let color = 'gray';
                if (candidate.stage === 'rejected') color = 'gray';
                else if (thisIdx < currentIdx) color = 'green';
                else if (thisIdx === currentIdx) color = 'blue';
                return {
                  key,
                  color,
                  children: (
                    <span style={{ fontWeight: thisIdx === currentIdx ? 'bold' : 'normal' }}>
                      {label}
                    </span>
                  ),
                };
              })}
          />
          {candidate.stage === 'rejected' && (
            <Tag color="red" style={{ fontSize: 14, padding: '4px 12px' }}>
              已在流程中被拒绝
            </Tag>
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      <Space style={{ marginBottom: 16 }}>
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/candidates')}>
          返回列表
        </Button>
        <Select
          value={candidate.stage}
          style={{ width: 150 }}
          onChange={handleStageChange}
          options={Object.entries(STAGE_LABELS).map(([value, label]) => ({ value, label }))}
        />
        <Button icon={<EditOutlined />} onClick={() => {
          editForm.setFieldsValue(candidate);
          setEditModalOpen(true);
        }}>
          编辑信息
        </Button>
        <Popconfirm title="确定删除该候选人？" onConfirm={handleDelete}>
          <Button danger icon={<DeleteOutlined />}>删除</Button>
        </Popconfirm>
      </Space>

      <Card title={`${candidate.name} - ${candidate.applied_position || '未指定职位'}`}>
        <Tabs items={tabItems} defaultActiveKey="info" />
      </Card>

      {/* 评估Modal */}
      <Modal
        title="添加评估"
        open={evalModalOpen}
        onCancel={() => setEvalModalOpen(false)}
        onOk={() => evalForm.submit()}
        destroyOnClose
      >
        <Form form={evalForm} layout="vertical" onFinish={handleAddEvaluation}>
          <Form.Item name="dimension" label="评估维度" rules={[{ required: true }]}>
            <Select
              options={EVALUATION_DIMENSIONS.map((d) => ({ value: d, label: d }))}
              placeholder="选择评估维度"
            />
          </Form.Item>
          <Form.Item name="score" label="分数 (1-10)" rules={[{ required: true }]}>
            <Input type="number" min={1} max={10} step={0.5} />
          </Form.Item>
          <Form.Item name="evaluator" label="评估人">
            <Input />
          </Form.Item>
          <Form.Item name="comments" label="评语">
            <Input.TextArea rows={3} />
          </Form.Item>
        </Form>
      </Modal>

      {/* 面试Modal */}
      <Modal
        title="添加面试记录"
        open={interviewModalOpen}
        onCancel={() => setInterviewModalOpen(false)}
        onOk={() => interviewForm.submit()}
        destroyOnClose
      >
        <Form form={interviewForm} layout="vertical" onFinish={handleAddInterview}>
          <Form.Item name="round" label="面试轮次" rules={[{ required: true }]}>
            <Input type="number" min={1} />
          </Form.Item>
          <Form.Item name="interviewer" label="面试官">
            <Input />
          </Form.Item>
          <Form.Item name="interview_type" label="面试方式" initialValue="onsite">
            <Select
              options={[
                { value: 'phone', label: '电话面试' },
                { value: 'video', label: '视频面试' },
                { value: 'onsite', label: '现场面试' },
              ]}
            />
          </Form.Item>
          <Form.Item name="interview_date" label="面试时间">
            <Input type="datetime-local" />
          </Form.Item>
          <Form.Item name="feedback" label="反馈">
            <Input.TextArea rows={3} />
          </Form.Item>
        </Form>
      </Modal>

      {/* 编辑候选人Modal */}
      <Modal
        title="编辑候选人信息"
        open={editModalOpen}
        onCancel={() => setEditModalOpen(false)}
        onOk={() => editForm.submit()}
        destroyOnClose
        width={600}
      >
        <Form form={editForm} layout="vertical" onFinish={handleEditCandidate}>
          <Form.Item name="name" label="姓名">
            <Input />
          </Form.Item>
          <Form.Item name="email" label="邮箱">
            <Input />
          </Form.Item>
          <Form.Item name="phone" label="电话">
            <Input />
          </Form.Item>
          <Form.Item name="gender" label="性别">
            <Select options={[{ value: '男' }, { value: '女' }, { value: '其他' }]} allowClear />
          </Form.Item>
          <Form.Item name="applied_position" label="应聘职位">
            <Input />
          </Form.Item>
          <Form.Item name="source" label="来源">
            <Input />
          </Form.Item>
          <Form.Item name="self_introduction" label="自我介绍">
            <Input.TextArea rows={4} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
