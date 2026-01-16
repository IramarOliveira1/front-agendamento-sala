"use client";

import React, { useState } from 'react';
import { Form, Input, Button, Row, Col, Typography, Image, message, Card } from 'antd';
import { useRouter } from 'next/navigation';
import { PatternFormat } from 'react-number-format';
import { useCep } from '../../services/useCep';
import { LoadingOutlined } from '@ant-design/icons';
import api from '../../services/api';
import axios from 'axios';

const { Title, Text } = Typography;

interface RegisterValues {
  name: string;
  surname: string;
  email: string;
  password: string;
  cep: string;
  address: string;
  number?: number;
  complement?: string;
  neighborhood: string;
  city: string;
  state: string;
}

export default function RegisterPage() {
  const [form] = Form.useForm();
  const router = useRouter();
  const [isCepLoaded, setIsCepLoaded] = useState(false);
  const [loadingSubmit, setLoadingSubmit] = useState(false);

  const { fetchCep, loading: loadingCep } = useCep(form);

  const handleCepBlur = async (e: React.FocusEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '');
    if (value.length === 8) {
      await fetchCep(e.target.value);
      setIsCepLoaded(true);
    } else {
      setIsCepLoaded(false);
    }
  };

  const onFinish = async (values: RegisterValues) => {
    setLoadingSubmit(true);
    try {
      const response = await api.post('/clients/store', values);

      message.success(response.data.message);
      router.push('/');
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        message.error(error.response?.data?.message ?? "Erro ao tentar salvar o cadastro.");
      } else {
        message.error("Ocorreu um erro inesperado.");
      }
    } finally {
      setLoadingSubmit(false);
    }
  };

  return (
    <div style={{ backgroundColor: '#f5f5f5', minHeight: '100vh', paddingBottom: '50px' }}>
      <div style={{
        backgroundColor: '#fff',
        padding: '20px 50px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottom: '1px solid #e8e8e8',
        marginBottom: '40px'
      }}>
        <Image src="/group.svg" alt="Logo" preview={false} width={40} />
        <Button
          onClick={() => router.push('/')}
          style={{ backgroundColor: '#000', color: '#fff', borderRadius: '5px', fontWeight: 'bold' }}
        >
          Login
        </Button>
      </div>

      <Row justify="center">
        <Col xs={22} sm={18} md={14} lg={10} xl={8}>
          <div style={{ textAlign: 'center', marginBottom: '30px' }}>
            <Title level={2} style={{ fontWeight: 'bold' }}>Cadastre-se</Title>
          </div>

          <Card style={{ borderRadius: '12px', border: '1px solid #e8e8e8' }}>
            <Form form={form} layout="vertical" onFinish={onFinish} requiredMark={false}>

              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item name="name" label={<Text strong>Nome <Text type="secondary" style={{ fontWeight: 'normal' }}>(Obrigatório)</Text></Text>} rules={[{ required: true, message: 'Nome é obrigatório' }]}>
                    <Input placeholder="Mateus" style={{ height: '45px' }} />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="surname" label={<Text strong>Sobrenome <Text type="secondary" style={{ fontWeight: 'normal' }}>(Obrigatório)</Text></Text>} rules={[{ required: true, message: 'Sobrenome é obrigatório' }]}>
                    <Input placeholder="Barbosa" style={{ height: '45px' }} />
                  </Form.Item>
                </Col>
              </Row>

              <Form.Item name="email" label={<Text strong>E-mail <Text type="secondary" style={{ fontWeight: 'normal' }}>(Obrigatório)</Text></Text>} rules={[{ required: true, message: 'E-mail é obrigatório', type: 'email' }]}>
                <Input placeholder="mateus@goldspell.com.br" style={{ height: '45px' }} />
              </Form.Item>

              <Form.Item name="password" label={<Text strong>Senha de acesso <Text type="secondary" style={{ fontWeight: 'normal' }}>(Obrigatório)</Text></Text>} rules={[{ required: true, message: 'Senha é obrigatório' }]}>
                <Input.Password placeholder="************" style={{ height: '45px' }} />
              </Form.Item>

              <Form.Item
                name="cep"
                label={<Text strong>CEP <Text type="secondary" style={{ fontWeight: 'normal' }}>(Obrigatório)</Text></Text>}
                rules={[{ required: true, message: 'Cep é obrigatório' }]}
              >
                <PatternFormat
                  format="#####-###"
                  customInput={Input}
                  onBlur={handleCepBlur}
                  placeholder="03333-050"
                  style={{ height: '45px' }}
                  suffix={loadingCep ? <LoadingOutlined spin /> : <div style={{ width: 14 }} />}
                />
              </Form.Item>

              {isCepLoaded && (
                <div style={{ marginTop: '20px' }}>
                  <Form.Item name="address" label={<Text strong>Endereço</Text>}>
                    <Input disabled style={{ height: '45px' }} />
                  </Form.Item>

                  <Row gutter={16}>
                    <Col span={12}>
                      <Form.Item name="number" label={<Text strong>Número</Text>}>
                        <Input style={{ height: '45px' }} />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item name="complement" label={<Text strong>Complemento</Text>}>
                        <Input style={{ height: '45px' }} />
                      </Form.Item>
                    </Col>
                  </Row>

                  <Form.Item name="neighborhood" label={<Text strong>Bairro</Text>}>
                    <Input disabled style={{ height: '45px' }} />
                  </Form.Item>

                  <Row gutter={16}>
                    <Col span={18}>
                      <Form.Item name="city" label={<Text strong>Cidade</Text>}>
                        <Input disabled style={{ height: '45px' }} />
                      </Form.Item>
                    </Col>
                    <Col span={6}>
                      <Form.Item name="state" label={<Text strong>Estado</Text>}>
                        <Input disabled style={{ height: '45px' }} />
                      </Form.Item>
                    </Col>
                  </Row>
                </div>
              )}

              <Form.Item style={{ marginTop: '30px' }}>
                <Button
                  type="primary"
                  htmlType="submit"
                  block
                  loading={loadingSubmit}
                  disabled={!isCepLoaded || loadingSubmit}
                  style={{
                    backgroundColor: isCepLoaded ? '#000' : '#d9d9d9',
                    height: '50px',
                    borderRadius: '5px',
                    fontWeight: 'bold',
                    border: 'none',
                    color: '#FFF'
                  }}
                >
                  {loadingSubmit ? 'Salvando...' : 'Cadastrar-se'}
                </Button>
              </Form.Item>
            </Form>
          </Card>
        </Col>
      </Row>
    </div>
  );
}