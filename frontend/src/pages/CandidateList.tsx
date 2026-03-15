import { useEffect, useState } from 'react';
import {
  Table, Input, Select, Tag, Button, Space, Card, Modal, Form, message,
} from 'antd';
import { PlusOutlined, SearchOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { Candidate, PipelineStage } from '../types';
import { STAGE_LABELS, STAGE_COLORS } from '../constants';

export default function CandidateList() {
  const navigate = useNavigate();
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [stageFilter, setStageFilter] = useState<PipelineStage | undefined>();
  const [modalOpen, setModalOpen] = useState(false);
  const [form] = Form.useForm();

  const fetchCandidates = async () => {
    setLoading(true);
    try {
      const params: any = {};
      if (search) params.search = search;
      if (stageFilter) params.stage = stageFilter;
      const res = await api.get('/candidates/', { params });
      setCandidates(res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCandidates();
  }, [stageFilter]);

  const handleCreate = async (values: any) => {
    try {
      await api.post('/candidates/', values);
      message.success('候选人创建成功');
      setModalOpen(false);
      form.resetFields();
      fetchCandidates();
    } catch (err: any) {
      message.error(err.response?.data?.detail || '创建失败');
    }
  };

  const columns = [
    {
      title: '姓名',
      dataIndex: 'name',
      key: 'name',
      render: (text: string, record: Candidate) => (
        <a onClick={() => navigate(`/candidates/${record.id}`)}>{text}</a>
      ),
    },
    { title: '邮箱', dataIndex: 'email', key: 'email' },
    { title: '电话', dataIndex: 'phone', key: 'phone' },
    { title: '应聘职位', dataIndex: 'applied_position', key: 'applied_position' },
    {
      title: '状态',
      dataIndex: 'stage',
      key: 'stage',
      render: (stage: PipelineStage) => (
        <Tag color={STAGE_COLORS[stage]}>{STAGE_LABELS[stage]}</Tag>
      ),
    },
    { title: '来源', dataIndex: 'source', key: 'source' },
    {
      title: '创建时间',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (v: string) => new Date(v).toLocaleDateString('zh-CN'),
    },
  ];

  return (
    <div>
      <Card>
        <Space style={{ marginBottom: 16, width: '100%', justifyContent: 'space-between' }}
          styles={{ item: { display: 'flex' } }}
        >
          <Space>
            <Input
              placeholder="搜索姓名/邮箱/电话"
              prefix={<SearchOutlined />}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onPressEnter={fetchCandidates}
              style={{ width: 250 }}
              allowClear
            />
            <Select
              placeholder="筛选状态"
              allowClear
              style={{ width: 150 }}
              value={stageFilter}
              onChange={setStageFilter}
              options={Object.entries(STAGE_LABELS).map(([value, label]) => ({
                value,
                label,
              }))}
            />
            <Button onClick={fetchCandidates}>查询</Button>
          </Space>
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setModalOpen(true)}>
            新增候选人
          </Button>
        </Space>

        <Table
          rowKey="id"
          columns={columns}
          dataSource={candidates}
          loading={loading}
          onRow={(record) => ({
            onClick: () => navigate(`/candidates/${record.id}`),
            style: { cursor: 'pointer' },
          })}
          pagination={{ pageSize: 20 }}
        />
      </Card>

      <Modal
        title="新增候选人"
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={() => form.submit()}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={handleCreate}>
          <Form.Item name="name" label="姓名" rules={[{ required: true, message: '请输入姓名' }]}>
            <Input />
          </Form.Item>
          <Form.Item name="email" label="邮箱" rules={[{ required: true, message: '请输入邮箱' }]}>
            <Input />
          </Form.Item>
          <Form.Item name="phone" label="电话">
            <Input />
          </Form.Item>
          <Form.Item name="applied_position" label="应聘职位">
            <Input />
          </Form.Item>
          <Form.Item name="source" label="来源渠道">
            <Input placeholder="如：Boss直聘、猎头、内推等" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
