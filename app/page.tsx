"use client";

import { Form, Input, Button, Typography, Card, Row, Col, Image, Divider, message } from 'antd';
import { useRouter } from 'next/navigation';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import { useState } from 'react';

const { Title, Text, Link } = Typography;
interface LoginValues {
    email?: string;
    password?: string;
}

export default function LoginPage() {
    const [form] = Form.useForm();
    const router = useRouter();
    const { login } = useAuth();
    const [loadingLogin, setLoadingLogin] = useState(false);

    const emailValue = Form.useWatch('email', form);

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
        <div style={{ backgroundColor: '#f6f4f1', minHeight: '100vh' }}>
            <Row justify={'space-between'} align={'bottom'} style={{ padding: '10px' }}>
                <Image src="/group.svg" alt="Logo" width={44} />
                <Button
                    type="primary"
                    style={{ backgroundColor: '#000', borderRadius: '5px', fontWeight: 'bold' }}
                    onClick={() => router.push('/cadastro')}
                >
                    Cadastre-se
                </Button>
            </Row>

            <Divider />

            <Row justify="center" align="middle" style={{ marginTop: '100px' }}>
                <Col xs={22} sm={16} md={12} lg={8}>
                    <div style={{ textAlign: 'center', marginBottom: '30px' }}>
                        <Title level={2} style={{ fontWeight: 'bold' }}>Entre na sua conta</Title>
                    </div>

                    <Card style={{ borderRadius: '8px', border: '1px solid #e8e8e8' }}>
                        <Form
                            form={form}
                            layout="vertical"
                            onFinish={handleSubmit}
                            requiredMark={false}
                        >
                            <Form.Item
                                name="email"
                                label={<Text strong>E-mail <Text type="secondary" style={{ fontWeight: 'normal' }}>(Obrigatório)</Text></Text>}
                                rules={[{ required: true, message: 'Por favor, insira seu e-mail' }, { type: 'email', message: 'E-mail inválido' }]}
                            >
                                <Input placeholder="Insira seu e-mail" style={{ height: '45px', borderRadius: '5px' }} />
                            </Form.Item>

                            {emailValue && (
                                <Form.Item
                                    name="password"
                                    label={<Text strong>Senha <Text type="secondary" style={{ fontWeight: 'normal' }}>(Obrigatório)</Text></Text>}
                                    rules={[{ required: true, message: 'Por favor, insira sua senha' }]}
                                    initialValue=""
                                >
                                    <Input.Password placeholder="Insira sua senha" style={{ height: '45px', borderRadius: '5px' }} />
                                </Form.Item>
                            )}

                            <Form.Item>
                                <Button
                                    type="primary"
                                    htmlType="submit"
                                    block
                                    style={{
                                        height: '45px',
                                        backgroundColor: emailValue ? '#000' : '#d9d9d9',
                                        borderColor: emailValue ? '#000' : '#d9d9d9',
                                        color: emailValue ? '#fff' : '#8c8c8c',
                                        borderRadius: '5px',
                                        fontWeight: 'bold',
                                        marginTop: '10px'
                                    }}
                                    disabled={!emailValue || loadingLogin}
                                >
                                    {loadingLogin ? 'Carregando...' : 'Acessar conta'}
                                </Button>
                            </Form.Item>

                            <Row
                                justify="space-between"
                                align="middle"
                            >
                                <Text type="secondary">Ainda não tem um cadastro? </Text>
                                <Link onClick={() => router.push('/cadastro')} style={{ color: '#000', fontWeight: 'bold', textDecoration: 'underline' }}>
                                    Cadastre-se
                                </Link>
                            </Row>
                        </Form>
                    </Card>
                </Col>
            </Row>
        </div>
    );
}