"use client";

import React, { useEffect, useState } from 'react';
import MainLayout from "../components/MainLayout";
import {
  Form, Input, Button, Row, Col, Typography, Grid, App, Spin
} from 'antd';
import api from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';
import axios from 'axios';
import { useCep } from '@/services/useCep';
import { PatternFormat } from 'react-number-format';
import { LoadingOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;
const { useBreakpoint } = Grid;

interface UpdateValues {
  name: string;
  surname: string;
  email: string;
  password?: string;
  cep: string;
  address: string;
  number?: number;
  complement?: string;
  neighborhood: string;
  city: string;
  state: string;
}

export default function MyAccountPage() {
  const screens = useBreakpoint();
  const isMobile = !screens.md;
  const { message } = App.useApp();
  const [form] = Form.useForm();
  const { user, updateUser } = useAuth();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const { fetchCep, loading: loadingCep } = useCep(form);

  const handleCepBlur = async (e: React.FocusEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '');
    if (value.length === 8) {
      await fetchCep(e.target.value);
    }
  };

  useEffect(() => {
    const handleMyAccount = async () => {
      if (!user?.id) return;
      try {
        setLoading(true);
        const response = await api.get(`/clients/${user.id}`);
        form.setFieldsValue(response.data);
      } catch (error: unknown) {
        if (axios.isAxiosError(error)) {
          message.error(error.response?.data?.message || "Erro ao carregar perfil.");
        } else {
          message.error("Ocorreu um erro inesperado.");
        }
      } finally {
        setLoading(false);
      }
    };

    handleMyAccount();
  }, [user?.id, form, message]);

  const onFinish = async (values: UpdateValues) => {
    try {
      setSaving(true);
      const payload = { ...values };
      if (!payload.password) {
        delete payload.password;
      }

      const response = await api.put(`/clients/${user?.id}`, payload);

      updateUser(response.data.client)

      message.success(response.data.message ?? "Informações atualizadas com sucesso!");
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        message.error(error.response?.data?.message || "Erro ao salvar alterações.");
      } else {
        message.error("Ocorreu um erro inesperado.");
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <MainLayout>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
          <Spin size="large" />
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div style={{ marginBottom: '32px', textAlign: isMobile ? 'center' : 'left' }}>
        <Title level={2} style={{ margin: 0, fontWeight: 'bold' }}>Minha conta</Title>
        <Text type="secondary">Ajuste informações da sua conta de forma simples</Text>
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', paddingBottom: '40px' }}>
        <div style={{
          width: '100%',
          maxWidth: '600px',
          border: '1px solid #f0f0f0',
          borderRadius: '12px',
          padding: isMobile ? '20px' : '40px',
          backgroundColor: '#fff'
        }}>
          <Form
            form={form}
            layout="vertical"
            onFinish={onFinish}
            requiredMark={false}
          >
            <Row gutter={16}>
              <Col xs={24} sm={12}>
                <Form.Item
                  name="name"
                  label={<Text strong>Nome <Text type="secondary" style={{ fontWeight: 'normal' }}>(Obrigatório)</Text></Text>}
                  rules={[{ required: true, message: 'Insira seu nome' }]}
                >
                  <Input style={{ height: '45px', borderRadius: '8px' }} />
                </Form.Item>
              </Col>
              <Col xs={24} sm={12}>
                <Form.Item
                  name="surname"
                  label={<Text strong>Sobrenome <Text type="secondary" style={{ fontWeight: 'normal' }}>(Obrigatório)</Text></Text>}
                  rules={[{ required: true, message: 'Insira seu sobrenome' }]}
                >
                  <Input style={{ height: '45px', borderRadius: '8px' }} />
                </Form.Item>
              </Col>
            </Row>

            <Form.Item
              name="email"
              label={<Text strong>E-mail <Text type="secondary" style={{ fontWeight: 'normal' }}>(Obrigatório)</Text></Text>}
              rules={[{ required: true, type: 'email', message: 'Insira um e-mail válido' }]}
            >
              <Input style={{ height: '45px', borderRadius: '8px' }} />
            </Form.Item>

            <Form.Item
              name="password"
              label={<Text strong>Nova Senha <Text type="secondary" style={{ fontWeight: 'normal' }}>(Deixe em branco para manter a atual)</Text></Text>}
            >
              <Input.Password
                placeholder="****************"
                style={{ height: '45px', borderRadius: '8px' }}
              />
            </Form.Item>

            <Form.Item
              name="cep"
              label={<Text strong>CEP <Text type="secondary" style={{ fontWeight: 'normal' }}>(Obrigatório)</Text></Text>}
              rules={[{ required: true, message: 'Insira o CEP' }]}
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

            <Form.Item name="address" label={<Text strong>Endereço</Text>}>
              <Input disabled style={{ height: '45px', borderRadius: '8px', backgroundColor: '#f5f5f5', color: '#000' }} />
            </Form.Item>

            <Row gutter={16}>
              <Col span={8}>
                <Form.Item name="number" label={<Text strong>Número</Text>}>
                  <Input style={{ height: '45px', borderRadius: '8px' }} />
                </Form.Item>
              </Col>
              <Col span={16}>
                <Form.Item name="complement" label={<Text strong>Complemento</Text>}>
                  <Input style={{ height: '45px', borderRadius: '8px' }} />
                </Form.Item>
              </Col>
            </Row>

            <Form.Item name="neighborhood" label={<Text strong>Bairro</Text>}>
              <Input disabled style={{ height: '45px', borderRadius: '8px', backgroundColor: '#f5f5f5', color: '#000' }} />
            </Form.Item>

            <Row gutter={16}>
              <Col span={18}>
                <Form.Item name="city" label={<Text strong>Cidade</Text>}>
                  <Input disabled style={{ height: '45px', borderRadius: '8px', backgroundColor: '#f5f5f5', color: '#000' }} />
                </Form.Item>
              </Col>
              <Col span={6}>
                <Form.Item name="state" label={<Text strong>UF</Text>}>
                  <Input disabled style={{ height: '45px', borderRadius: '8px', backgroundColor: '#f5f5f5', color: '#000' }} />
                </Form.Item>
              </Col>
            </Row>

            <Form.Item style={{ marginTop: '32px', marginBottom: 0 }}>
              <Button
                type="primary"
                htmlType="submit"
                block
                loading={saving}
                style={{
                  height: '50px',
                  backgroundColor: '#000',
                  borderRadius: '8px',
                  fontSize: '16px',
                  fontWeight: 'bold',
                  border: 'none'
                }}
              >
                Salvar Alterações
              </Button>
            </Form.Item>
          </Form>
        </div>
      </div>
    </MainLayout>
  );
}