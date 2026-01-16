"use client";

import { Card, Form, Input, Button, Typography, Row, Col, Image, message } from "antd";
import { EyeInvisibleOutlined, EyeTwoTone } from "@ant-design/icons";
import { useState } from "react";
import axios from "axios";
import { useAuth } from "@/contexts/AuthContext";

const { Title } = Typography;

interface LoginValues {
  email?: string;
  password?: string;
}

export default function LoginAdminPage() {
  const [loadingLogin, setLoadingLogin] = useState(false);
  const { login } = useAuth();

  async function handleSubmit(values: LoginValues) {
    setLoadingLogin(true);
    try {
      await login(values);
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        message.error(error.response?.data?.message ?? "Erro ao tentar fazer login.");
      } else {
        message.error("Ocorreu um erro inesperado.");
      }
    } finally {
      setLoadingLogin(false);
    }
  }

  return (
    <Row
      justify="center"
      align="middle"
      style={{ minHeight: '100vh', backgroundColor: '#f6f4f1', padding: '20px' }}
    >
      <Col xs={24} sm={16} md={12} lg={8} xl={6}>
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <Image src="/group.svg" alt="Logo" style={{ marginBottom: '24px' }} />
          <Title level={4} style={{ margin: 0 }}>
            Login Admin
          </Title>
        </div>

        <Card>
          <Form
            layout="vertical"
            onFinish={handleSubmit}
            requiredMark={false}
          >
            <Form.Item
              label="E-mail"
              name="email"
              rules={[
                { required: true, message: "Informe seu e-mail" },
                { type: "email", message: "E-mail inválido" },
              ]}
            >
              <Input size="large" placeholder="seu@email.com" />
            </Form.Item>

            <Form.Item
              label="Senha de acesso"
              name="password"
              rules={[{ required: true, message: "Informe sua senha" }]}
            >
              <Input.Password
                size="large"
                placeholder="************"
                iconRender={(visible) =>
                  visible ? <EyeTwoTone /> : <EyeInvisibleOutlined />
                }
              />
            </Form.Item>

            <Form.Item style={{ marginBottom: 0 }}>
              <Button
                type="primary"
                size="large"
                htmlType="submit"
                block
                disabled={loadingLogin}
                style={{ backgroundColor: '#000', borderColor: '#000', color: '#fff', }}
              >
                {loadingLogin ? 'Carregando...' : 'Acessar conta'}
              </Button>
            </Form.Item>
          </Form>
        </Card>
      </Col>
    </Row>
  );
}
