import { useEffect, useState } from 'react';
import {
  Card, Button, Modal, Form, Input, Switch, Space, Table, Tag, Popconfirm, message,
} from 'antd';
import { PlusOutlined, DeleteOutlined } from '@ant-design/icons';
import api from '../api';
import { QuestionnaireTemplate, QuestionItem } from '../types';

export default function QuestionnaireManager() {
  const [templates, setTemplates] = useState<QuestionnaireTemplate[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [detailModal, setDetailModal] = useState<QuestionnaireTemplate | null>(null);
  const [form] = Form.useForm();
  const [questions, setQuestions] = useState<QuestionItem[]>([]);

  const fetchTemplates = () => {
    api.get('/questionnaires/templates').then((res) => setTemplates(res.data));
  };

  useEffect(() => {
    fetchTemplates();
  }, []);

  const addQuestion = () => {
    setQuestions([
      ...questions,
      {
        id: `q_${Date.now()}`,
        type: 'text',
        label: '',
        required: true,
      },
    ]);
  };

  const removeQuestion = (idx: number) => {
    setQuestions(questions.filter((_, i) => i !== idx));
  };

  const updateQuestion = (idx: number, field: string, value: any) => {
    const updated = [...questions];
    (updated[idx] as any)[field] = value;
    setQuestions(updated);
  };

  const handleCreate = async (values: any) => {
    if (questions.length === 0) {
      message.warning('请至少添加一个问题');
      return;
    }
    try {
      await api.post('/questionnaires/templates', {
        ...values,
        questions,
      });
      message.success('问卷模板创建成功');
      setModalOpen(false);
      form.resetFields();
      setQuestions([]);
      fetchTemplates();
    } catch (err: any) {
      message.error(err.response?.data?.detail || '创建失败');
    }
  };

  const handleDelete = async (id: number) => {
    await api.delete(`/questionnaires/templates/${id}`);
    message.success('已删除');
    fetchTemplates();
  };

  const columns = [
    { title: '标题', dataIndex: 'title', key: 'title' },
    { title: '描述', dataIndex: 'description', key: 'description', ellipsis: true },
    {
      title: '问题数',
      dataIndex: 'questions',
      key: 'questions',
      render: (q: any[]) => q?.length || 0,
    },
    {
      title: '状态',
      dataIndex: 'is_active',
      key: 'is_active',
      render: (v: boolean) => <Tag color={v ? 'green' : 'default'}>{v ? '启用' : '禁用'}</Tag>,
    },
    {
      title: '创建时间',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (v: string) => new Date(v).toLocaleDateString('zh-CN'),
    },
    {
      title: '操作',
      key: 'actions',
      render: (_: any, record: QuestionnaireTemplate) => (
        <Space>
          <Button size="small" onClick={() => setDetailModal(record)}>查看</Button>
          <Popconfirm title="确定删除？" onConfirm={() => handleDelete(record.id)}>
            <Button size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <Card
        title="问卷模板管理"
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setModalOpen(true)}>
            创建问卷模板
          </Button>
        }
      >
        <Table rowKey="id" columns={columns} dataSource={templates} pagination={{ pageSize: 10 }} />
      </Card>

      {/* 创建模板 */}
      <Modal
        title="创建问卷模板"
        open={modalOpen}
        onCancel={() => { setModalOpen(false); setQuestions([]); }}
        onOk={() => form.submit()}
        width={700}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={handleCreate}>
          <Form.Item name="title" label="问卷标题" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="description" label="描述">
            <Input.TextArea rows={2} />
          </Form.Item>
        </Form>

        <div style={{ marginTop: 16 }}>
          <h4>问题列表</h4>
          {questions.map((q, idx) => (
            <Card key={q.id} size="small" style={{ marginBottom: 8 }}>
              <Space direction="vertical" style={{ width: '100%' }}>
                <Space>
                  <Input
                    placeholder="问题内容"
                    value={q.label}
                    onChange={(e) => updateQuestion(idx, 'label', e.target.value)}
                    style={{ width: 300 }}
                  />
                  <select
                    value={q.type}
                    onChange={(e) => updateQuestion(idx, 'type', e.target.value)}
                    style={{ padding: '4px 8px' }}
                  >
                    <option value="text">文本</option>
                    <option value="select">单选</option>
                    <option value="multiselect">多选</option>
                    <option value="rating">评分</option>
                  </select>
                  <Switch
                    checked={q.required}
                    onChange={(v) => updateQuestion(idx, 'required', v)}
                    checkedChildren="必填"
                    unCheckedChildren="选填"
                  />
                  <Button size="small" danger onClick={() => removeQuestion(idx)}>
                    删除
                  </Button>
                </Space>
                {(q.type === 'select' || q.type === 'multiselect') && (
                  <Input
                    placeholder="选项（用逗号分隔）"
                    value={q.options?.join(',') || ''}
                    onChange={(e) =>
                      updateQuestion(idx, 'options', e.target.value.split(',').map((s) => s.trim()))
                    }
                  />
                )}
              </Space>
            </Card>
          ))}
          <Button type="dashed" onClick={addQuestion} block icon={<PlusOutlined />}>
            添加问题
          </Button>
        </div>
      </Modal>

      {/* 查看详情 */}
      <Modal
        title={`问卷详情: ${detailModal?.title || ''}`}
        open={!!detailModal}
        onCancel={() => setDetailModal(null)}
        footer={null}
        width={600}
      >
        {detailModal && (
          <div>
            <p>{detailModal.description}</p>
            <h4>问题列表:</h4>
            {detailModal.questions.map((q, idx) => (
              <Card key={q.id || idx} size="small" style={{ marginBottom: 8 }}>
                <Space>
                  <Tag>{idx + 1}</Tag>
                  <span>{q.label}</span>
                  <Tag color="blue">{
                    { text: '文本', select: '单选', multiselect: '多选', rating: '评分' }[q.type]
                  }</Tag>
                  {q.required && <Tag color="red">必填</Tag>}
                </Space>
                {q.options && (
                  <div style={{ marginTop: 4 }}>
                    选项: {q.options.join(', ')}
                  </div>
                )}
              </Card>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
}
