"use client";

import { useState, useEffect, useCallback } from 'react';
import MainLayout from "../components/MainLayout";
import {
    Table, Input, DatePicker, Button, Row, Col,
    Typography, Grid, Switch,
    Empty, App,
    Flex
} from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import { AdminGuard } from '../components/AdminGuard';
import api from '@/services/api';
import dayjs from 'dayjs';
import axios from 'axios';

const { Title, Text } = Typography;
const { useBreakpoint } = Grid;

interface Client {
    id: number;
    created_at: string;
    name: string;
    surname: string;
    address: string;
    number: string;
    complement: string;
    neighborhood: string;
    city: string;
    state: string;
    status: boolean;
}

export default function ClientsPage() {
    const screens = useBreakpoint();
    const isMobile = !screens.md;
    const { message } = App.useApp();

    const [clients, setClients] = useState<Client[]>([]);
    const [loading, setLoading] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalClients, setTotalClients] = useState(0);
    const [searchName, setSearchName] = useState('');
    const [dateFilter, setDateFilter] = useState<string | null>(null);

    const isFilterDisabled = !searchName.trim() && !dateFilter;

    const handleListClient = useCallback(async (page: number, name?: string, date?: string | null) => {
        try {
            setLoading(true);
            const response = await api.get('/clients/list', {
                params: {
                    page,
                    limit: 7,
                    name: name || undefined,
                    date: date || undefined
                }
            });

            setClients(response.data.data);
            setTotalClients(response.data.pagination.total);
            setCurrentPage(response.data.pagination.page);
        } catch (error: unknown) {
            if (axios.isAxiosError(error)) {
                message.error(error.response?.data?.message || "Erro ao carregar clientes.");
            } else {
                message.error("Ocorreu um erro inesperado.");
            }
        } finally {
            setLoading(false);
        }
    }, [message]);

    useEffect(() => {
        handleListClient(1, '', null);
    }, [handleListClient]);

    const handleStatusChange = async (checked: boolean, id: number) => {
        try {
            const response = await api.put(`/clients/status/${id}`, { status: checked });

            setClients(prev => prev.map(c => c.id === id ? { ...c, status: checked } : c));

            message.success(response.data.message ?? `Status do cliente atualizado com sucesso!`);
        } catch (error: unknown) {
            if (axios.isAxiosError(error)) {
                message.error(error.response?.data?.message || "Erro ao alterar status.");
            } else {
                message.error("Ocorreu um erro inesperado.");
            }
        }
    };

    const columns = [
        {
            title: 'Data de cadastro ↑↓',
            dataIndex: 'created_at',
            key: 'created_at',
            width: 200,
            render: (date: string) => dayjs(date).format('DD/MM/YYYY [às] HH:mm'),
        },
        {
            title: 'Nome',
            key: 'name',
            render: (_: unknown, record: Client) => (
                <div>
                    <Text strong style={{ display: 'block' }}>{`${record.name} ${record.surname}`}</Text>
                    <Text type="secondary" style={{ fontSize: '12px' }}>Cliente</Text>
                </div>
            ),
        },
        {
            title: 'Endereço',
            key: 'address',
            render: (_: unknown, record: Client) => {
                const fullAddress = `${record.address}${record.number ? `, nº ${record.number}` : ''}, ${record.neighborhood}, ${record.city} - ${record.state}`;
                return <Text title={fullAddress}>{fullAddress}</Text>;
            },
        },
        {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            align: 'right' as const,
            width: 100,
            render: (status: boolean, record: Client) => (
                <Switch
                    checked={status}
                    onChange={(checked) => handleStatusChange(checked, record.id)}
                    style={{ backgroundColor: status ? '#000' : '#d9d9d9' }}
                />
            ),
        },
    ];

    return (
        <AdminGuard>
            <MainLayout>
                <div style={{ marginBottom: '32px', textAlign: isMobile ? 'center' : 'left' }}>
                    <Title level={2} style={{ margin: 0, fontWeight: 'bold' }}>Clientes</Title>
                    <Text type="secondary">Overview de todos os clientes</Text>
                </div>

                <div style={{
                    border: '1px solid #f0f0f0',
                    borderRadius: '12px',
                    padding: isMobile ? '16px' : '24px',
                    backgroundColor: '#fff'
                }}>

                    <Row style={{ marginBottom: '32px' }}>
                        <Col span={24}>
                            <Flex
                                gap="middle"
                                className="filter-container"
                                style={{ width: '100%' }}
                            >
                                <Input
                                    placeholder="Filtre por nome"
                                    value={searchName}
                                    onChange={(e) => setSearchName(e.target.value)}
                                    onPressEnter={() => handleListClient(1, searchName, dateFilter)}
                                    prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />}
                                    style={{ width: isMobile ? '100%' : 350, height: '45px', borderRadius: '8px' }}
                                    className="input-search"
                                />
                                <DatePicker
                                    placeholder="Selecione a data"
                                    format="DD/MM/YYYY"
                                    value={dateFilter ? dayjs(dateFilter) : null}
                                    onChange={(date) => setDateFilter(date ? date.format('YYYY-MM-DD') : null)}
                                    style={{ width: isMobile ? '100%' : 180, height: '45px', borderRadius: '8px' }}
                                />
                                <Button
                                    type="primary"
                                    disabled={isFilterDisabled}
                                    icon={<SearchOutlined />}
                                    onClick={() => handleListClient(1, searchName, dateFilter)}
                                    className="btn-search"
                                    style={{
                                        backgroundColor: isFilterDisabled ? '#d9d9d9' : '#000',
                                        height: '45px',
                                        width: isMobile ? '100%' : '50px',
                                        borderRadius: '8px',
                                        border: 'none'
                                    }}
                                />

                                {!isFilterDisabled && (
                                    <Button
                                        type="primary"
                                        className="btn-filter-clear"
                                        onClick={() => {
                                            setSearchName('');
                                            setDateFilter(null);
                                            setCurrentPage(1);
                                            handleListClient(1);
                                        }}
                                        style={{ backgroundColor: '#595959', height: '45px', }}
                                    >
                                        Limpar filtro
                                    </Button>
                                )}
                            </Flex>
                        </Col>
                    </Row>

                    <Table
                        columns={columns}
                        dataSource={clients}
                        rowKey="id"
                        loading={loading}
                        pagination={{
                            current: currentPage,
                            total: totalClients,
                            pageSize: 7,
                            onChange: (page) => handleListClient(page, searchName, dateFilter),
                            showSizeChanger: false
                        }}
                        scroll={{ x: 900 }}
                        locale={{
                            emptyText: <Empty description="Nenhum cliente encontrado." />
                        }}
                    />
                </div>

                <style jsx global>{`
                    .ant-table-thead > tr > th {
                        background-color: transparent !important;
                        border-bottom: 2px solid #f0f0f0 !important;
                        color: #8c8c8c !important;
                        font-weight: 500 !important;
                    }
                    .ant-table-tbody > tr > td {
                        border-bottom: 1px solid #f0f0f0 !important;
                        padding: 16px 8px !important;
                    }
                    @media (max-width: 767px) {
                        .ant-space { width: 100%; }
                        .ant-space-item { width: 100% !important; }
                        .ant-picker, .ant-input-affix-wrapper, .ant-btn { width: 100% !important; }
                    }
                    .btn-search { width: 50px !important; }
                    .input-search { width: 350px !important; }
                    .btn-filter-clear { width: auto !important; }
                    .btn-create-room { width: auto !important; }
                    .filter-container { flex-direction: row !important; align-items: center !important; }

                    @media (max-width: 767px) {
                        .input-search, 
                        .btn-search, 
                        .btn-filter-clear, 
                        .btn-create-room { 
                        width: 100% !important; 
                    }
                    .filter-container { 
                        flex-direction: column !important; 
                        align-items: stretch !important; 
                    }
                    .ant-space {
                        flex-direction: column !important;
                        align-items: stretch !important;
                    }
                    .ant-input-affix-wrapper {
                        width: 100% !important;
                    }
                    }
                `}</style>
            </MainLayout>
        </AdminGuard>
    );
}