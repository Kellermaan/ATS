import { useState } from 'react';
import { Card, Upload, Button, message, Descriptions, Tag, Space, Alert, Form, Input } from 'antd';
import { UploadOutlined, CheckCircleOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import api from '../api';

export default function ResumeUpload() {
  const navigate = useNavigate();
  const [parsedData, setParsedData] = useState<any>(null);
  const [candidateId, setCandidateId] = useState<number | null>(null);
  const [uploading, setUploading] = useState(false);
  const [form] = Form.useForm();

  const handleUpload = async (file: File) => {
    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await api.post('/resumes/upload-and-create', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setParsedData(res.data.parsed_data);
      setCandidateId(res.data.candidate_id);

      if (res.data.is_existing) {
        message.warning('该候选人已存在');
      } else {
        message.success('简历上传并解析成功');
      }

      // 设置缺失字段的补充表单
      if (res.data.parsed_data) {
        form.setFieldsValue({
          name: res.data.parsed_data.name || '',
          email: res.data.parsed_data.email || '',
          phone: res.data.parsed_data.phone || '',
        });
      }
    } catch (err: any) {
      message.error(err.response?.data?.detail || '上传失败');
    } finally {
      setUploading(false);
    }

    return false; // 阻止antd默认上传行为
  };

  const handleSupplementInfo = async (values: any) => {
    if (!candidateId) return;
    try {
      await api.put(`/candidates/${candidateId}`, values);
      message.success('信息已补充');
      navigate(`/candidates/${candidateId}`);
    } catch (err: any) {
      message.error(err.response?.data?.detail || '更新失败');
    }
  };

  return (
    <div>
      <Card title="上传简历">
        <Upload
          accept=".pdf"
          maxCount={1}
          beforeUpload={handleUpload}
          showUploadList={false}
        >
          <Button icon={<UploadOutlined />} loading={uploading} size="large" type="primary">
            选择PDF简历
          </Button>
        </Upload>
        <p style={{ marginTop: 8, color: '#999' }}>
          支持PDF格式，上传后系统将自动解析简历内容并创建候选人条目
        </p>
      </Card>

      {parsedData && (
        <>
          <Card title="解析结果" style={{ marginTop: 16 }}>
            <Descriptions bordered column={2}>
              <Descriptions.Item label="姓名">
                {parsedData.name || <Tag color="warning">未识别</Tag>}
              </Descriptions.Item>
              <Descriptions.Item label="邮箱">
                {parsedData.email || <Tag color="warning">未识别</Tag>}
              </Descriptions.Item>
              <Descriptions.Item label="电话">
                {parsedData.phone || <Tag color="warning">未识别</Tag>}
              </Descriptions.Item>
              <Descriptions.Item label="技能">
                <Space wrap>
                  {parsedData.skills?.map((s: string, i: number) => (
                    <Tag key={i} color="blue">{s}</Tag>
                  ))}
                  {(!parsedData.skills || parsedData.skills.length === 0) && (
                    <Tag color="warning">未识别</Tag>
                  )}
                </Space>
              </Descriptions.Item>
            </Descriptions>

            {parsedData.missing_fields?.length > 0 && (
              <Alert
                type="warning"
                message="以下字段未能从简历中提取，请手动补充"
                description={parsedData.missing_fields.join('、')}
                style={{ marginTop: 16 }}
                showIcon
              />
            )}
          </Card>

          <Card title="补充信息" style={{ marginTop: 16 }}>
            <Form form={form} layout="vertical" onFinish={handleSupplementInfo}>
              <Form.Item name="name" label="姓名" rules={[{ required: true }]}>
                <Input />
              </Form.Item>
              <Form.Item name="email" label="邮箱" rules={[{ required: true }]}>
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
              <Space>
                <Button type="primary" htmlType="submit" icon={<CheckCircleOutlined />}>
                  确认并查看候选人
                </Button>
                {candidateId && (
                  <Button onClick={() => navigate(`/candidates/${candidateId}`)}>
                    直接查看候选人
                  </Button>
                )}
              </Space>
            </Form>
          </Card>
        </>
      )}
    </div>
  );
}
