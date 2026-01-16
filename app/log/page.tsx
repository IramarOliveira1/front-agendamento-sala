"use client";

import { useState, useEffect, useCallback } from 'react';
import MainLayout from "../components/MainLayout";
import {
    Table, Input, DatePicker, Button, Row, Col,
    Tag, Space, Typography, Grid, Empty, App,
    Flex
} from 'antd';
import {
    SearchOutlined,
    UserOutlined,
    ScheduleOutlined,
} from '@ant-design/icons';
import api from '@/services/api';
import dayjs from 'dayjs';
import axios from 'axios';
import { useAuth } from '@/contexts/AuthContext';

const { Title, Text } = Typography;
const { useBreakpoint } = Grid;

interface LogEntry {
    id: number;
    type: string;
    module: string;
    id_client: number;
    createdAt: string;
    client: {
        id: number;
        name: string;
        surname: string;
    };
}

export default function LogsPage() {
    const screens = useBreakpoint();
    const isMobile = !screens.md;
    const { message } = App.useApp();
    const { user } = useAuth();

    const [logs, setLogs] = useState<LogEntry[]>([]);
    const [loading, setLoading] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalLogs, setTotalLogs] = useState(0);
    const [search, setSearch] = useState('');
    const [dateFilter, setDateFilter] = useState<string | null>(null);

    const isFilterDisabled = !search.trim() && !dateFilter;

    const handleListLogs = useCallback(async (page: number, searchText?: string, date?: string | null) => {
        try {
            setLoading(true);
            const response = await api.get('/log/index', {
                params: {
                    page,
                    limit: 7,
                    search: searchText || undefined,
                    date: date || undefined
                }
            });

            setLogs(response.data.data);
            setTotalLogs(response.data.pagination.total);
            setCurrentPage(response.data.pagination.page);
        } catch (error: unknown) {
            if (axios.isAxiosError(error)) {
                message.error(error.response?.data?.message || "Erro ao carregar logs.");
            } else {
                message.error("Ocorreu um erro inesperado.");
            }
        } finally {
            setLoading(false);
        }
    }, [message]);

    useEffect(() => {
        handleListLogs(1, '', null);
    }, [handleListLogs]);

    const columns = [
        ...(user?.isAdmin ? [{
            title: 'Cliente',
            key: 'client',
            render: (_: unknown, record: LogEntry) => (
                <div>
                    <Text strong style={{ display: 'block' }}>
                        {`${record.client?.name} ${record.client?.surname}`}
                    </Text>
                    <Text type="secondary" style={{ fontSize: '12px' }}>{'Cliente'}</Text>
                </div>
            ),
        }] : []),
        {
            title: 'Tipo de atividade',
            dataIndex: 'type',
            key: 'type',
            render: (type: string) => (
                <Tag style={{ borderRadius: '12px', padding: '0 12px', backgroundColor: '#f5f5f5', border: '1px solid #d9d9d9' }}>
                    {type}
                </Tag>
            ),
        },
        {
            title: 'Módulo',
            dataIndex: 'module',
            key: 'module',
            render: (module: string) => (
                <Space>
                    {module === 'Agendamento' ? <ScheduleOutlined /> : <UserOutlined />}
                    <Tag style={{ borderRadius: '12px', padding: '0 12px', border: '1px solid #d9d9d9', background: '#fff' }}>
                        {module}
                    </Tag>
                </Space>
            ),
        },
        {
            title: 'Data e horário',
            dataIndex: 'createdAt',
            key: 'createdAt',
            render: (date: string) => dayjs(date).format('DD/MM/YYYY [às] HH:mm'),
        },
    ];

    return (
        <MainLayout>
            <div style={{ marginBottom: '32px', textAlign: isMobile ? 'center' : 'left' }}>
                <Title level={2} style={{ margin: 0, fontWeight: 'bold' }}>Logs</Title>
                <Text type="secondary">Acompanhe todos os Logs de clientes</Text>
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
                                placeholder={user?.isAdmin ? "Filtre por nome, atividade ou módulo" : "Filtre por atividade ou módulo"}
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                onPressEnter={() => handleListLogs(1, search, dateFilter)}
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
                                onClick={() => handleListLogs(1, search, dateFilter)}
                                style={{
                                    backgroundColor: isFilterDisabled ? '#d9d9d9' : '#000',
                                    height: '45px',
                                    width: isMobile ? '100%' : '50px',
                                    borderRadius: '8px',
                                    border: 'none'
                                }}
                                className="btn-search"
                            />

                            {!isFilterDisabled && (
                                <Button
                                    type="primary"
                                    onClick={() => {
                                        setSearch('');
                                        setDateFilter(null);
                                        setCurrentPage(1);
                                        handleListLogs(1);
                                    }}
                                    style={{ backgroundColor: '#595959', height: '45px', }}
                                    className="btn-filter-clear"
                                >
                                    Limpar filtro
                                </Button>
                            )}
                        </Flex>
                    </Col>
                </Row>

                <Table
                    columns={columns}
                    dataSource={logs}
                    rowKey="id"
                    loading={loading}
                    pagination={{
                        current: currentPage,
                        total: totalLogs,
                        pageSize: 7,
                        onChange: (page) => handleListLogs(page, search, dateFilter),
                    }}
                    scroll={{ x: 1000 }}
                    locale={{
                        emptyText: <Empty description="Nenhum log encontrado." />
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
    );
}