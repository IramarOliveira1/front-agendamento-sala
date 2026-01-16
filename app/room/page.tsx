"use client";

import { useState, useEffect, useCallback } from 'react';
import MainLayout from "../components/MainLayout";
import {
    Table, Input, Button, Row, Col, Tag,
    Typography, Grid, Switch, Modal, Form, TimePicker,
    Empty, App, Spin,
    Flex
} from 'antd';
import {
    SearchOutlined,
    ClockCircleOutlined,
    EditOutlined,
    PlusOutlined
} from '@ant-design/icons';
import api from '@/services/api';
import dayjs from 'dayjs';
import axios from 'axios';
import { AdminGuard } from '../components/AdminGuard';

const { Title, Text } = Typography;
const { useBreakpoint } = Grid;

interface RoomDataType {
    id: number;
    name: string;
    start_time: string;
    end_time: string;
    room_duration: number;
    status: boolean;
}

export default function RoomsPage() {
    const screens = useBreakpoint();
    const isMobile = !screens.md;
    const { message } = App.useApp();
    const [form] = Form.useForm();

    const [rooms, setRooms] = useState<RoomDataType[]>([]);
    const [loading, setLoading] = useState(false);
    const [modalLoading, setModalLoading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [totalLogs, setTotalLogs] = useState(0);

    const isFilterDisabled = !searchTerm.trim();

    const handleListRooms = useCallback(async (page: number, search: string = '') => {
        try {
            setLoading(true);
            const response = await api.get('/room/list', { params: { page: page, limit: 7, name: search || undefined } });
            setRooms(response.data.data);
            setCurrentPage(response.data.pagination.page);
            setTotalLogs(response.data.pagination.total);
        } catch (error: unknown) {
            if (axios.isAxiosError(error)) {
                message.error(error.response?.data?.message ?? "Erro ao carregar salas.");
            } else {
                message.error("Ocorreu um erro inesperado.");
            }
        } finally {
            setLoading(false);
        }
    }, [message]);
    
    useEffect(() => {
        handleListRooms(1);
    }, [handleListRooms]);

    const showModal = async (record?: RoomDataType) => {
        if (record) {
            setEditingId(record.id);
            setIsModalOpen(true);
            setModalLoading(true);
            try {
                const response = await api.get(`/room/${record.id}`);
                const data = response.data;

                form.setFieldsValue({
                    name: data.name,
                    time_range: [dayjs(data.start_time, 'HH:mm'), dayjs(data.end_time, 'HH:mm')],
                    room_duration: data.room_duration,
                    status: data.status
                });
            } catch (error: unknown) {
                if (axios.isAxiosError(error)) {
                    message.error(error.response?.data?.message ?? "Erro ao buscar detalhes da sala.");
                } else {
                    message.error("Ocorreu um erro inesperado.");
                }
                setIsModalOpen(false);
            } finally {
                setModalLoading(false);
            }
        } else {
            setEditingId(null);
            form.resetFields();
            form.setFieldsValue({ status: true });
            setIsModalOpen(true);
        }
    };

    const handleSave = async () => {
        try {
            const values = await form.validateFields();
            const payload = {
                name: values.name,
                startTime: values.time_range[0].format('HH:mm'),
                endTime: values.time_range[1].format('HH:mm'),
                roomDuration: Number(values.room_duration),
                status: values.status
            };

            if (editingId) {
                await api.put(`/room/${editingId}`, payload);
                message.success("Sala atualizada com sucesso!");
            } else {
                await api.post('/room/store', payload);
                message.success("Sala criada com sucesso!");
            }

            setIsModalOpen(false);
            handleListRooms(1, searchTerm);
        } catch (error) {
            if (axios.isAxiosError(error)) {
                message.error(error.response?.data?.message || "Erro ao salvar sala.");
            }
        }
    };

    const columns = [
        {
            title: 'Nome da Sala',
            dataIndex: 'name',
            key: 'name',
            render: (name: string) => (
                <Tag color="black" style={{ borderRadius: '15px', padding: '2px 15px', fontWeight: 'bold' }}>
                    {name}
                </Tag>
            ),
        },
        { title: 'Início', dataIndex: 'start_time', key: 'start_time' },
        { title: 'Término', dataIndex: 'end_time', key: 'end_time' },
        {
            title: 'Duração',
            dataIndex: 'room_duration',
            key: 'room_duration',
            render: (val: number) => `${val} min`
        },
        {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            render: (status: boolean) => (
                <Tag
                    color={status ? "green" : "red"}
                    style={{ borderRadius: '15px', padding: '2px 15px', fontWeight: 'bold', minWidth: '85px', textAlign: 'center' }}
                >
                    {status ? "ATIVO" : "INATIVO"}
                </Tag>
            ),
        },
        {
            title: 'Ação',
            key: 'action',
            align: 'right' as const,
            render: (_: unknown, record: RoomDataType) => (
                <Button
                    shape="circle"
                    icon={<EditOutlined />}
                    onClick={() => showModal(record)}
                    style={{ backgroundColor: '#000', color: '#fff', border: 'none' }}
                />
            ),
        },
    ];

    return (
        <AdminGuard>
            <MainLayout>
                <div style={{ marginBottom: '32px', textAlign: isMobile ? 'center' : 'left' }}>
                    <Title level={2} style={{ margin: 0, fontWeight: 'bold' }}>Salas</Title>
                    <Text type="secondary">Gerencie as salas e horários de funcionamento</Text>
                </div>

                <div style={{ border: '1px solid #f0f0f0', borderRadius: '12px', padding: isMobile ? '16px' : '24px', backgroundColor: '#fff' }}>
                    <Row gutter={[16, 24]} align="middle" justify="space-between" style={{ marginBottom: '32px' }}>
                        <Col xs={24} lg={16}>
                            <Flex
                                gap="middle"
                                className="filter-container"
                                style={{ width: '100%' }}
                            >
                                <Input
                                    placeholder="Filtre pelo nome da sala..."
                                    value={searchTerm}
                                    onChange={e => setSearchTerm(e.target.value)}
                                    onPressEnter={() => handleListRooms(1, searchTerm)}
                                    prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />}
                                    style={{
                                        width: isMobile ? '100%' : 350,
                                        height: '45px',
                                        borderRadius: '8px'
                                    }}
                                    className="input-search"
                                />

                                <Button
                                    type="primary"
                                    icon={<SearchOutlined />}
                                    disabled={isFilterDisabled}
                                    onClick={() => handleListRooms(1, searchTerm)}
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
                                            setSearchTerm('');
                                            setCurrentPage(1);
                                            handleListRooms(1);
                                        }}
                                        style={{
                                            backgroundColor: '#595959',
                                            height: '45px',
                                            borderRadius: '8px',
                                            border: 'none'
                                        }}
                                        className="btn-filter-clear"
                                    >
                                        Limpar filtro
                                    </Button>
                                )}
                            </Flex>
                        </Col>

                        <Col xs={24} lg={8} style={{ textAlign: isMobile ? 'center' : 'right' }}>
                            <Button
                                type="primary"
                                icon={<PlusOutlined />}
                                block={isMobile} // Ocupa 100% no mobile
                                onClick={() => showModal()}
                                style={{
                                    backgroundColor: '#000',
                                    borderRadius: '8px',
                                    height: '45px',
                                    fontWeight: 'bold',
                                    border: 'none'
                                }}
                            >
                                Criar Sala
                            </Button>
                        </Col>
                    </Row>

                    <Table
                        columns={columns}
                        dataSource={rooms}
                        rowKey="id"
                        loading={loading}
                        pagination={{
                            current: currentPage,
                            total: totalLogs,
                            pageSize: 7,
                            onChange: (page) => handleListRooms(page),
                        }}
                        scroll={{ x: 800 }}
                        locale={{ emptyText: <Empty description="Nenhuma sala encontrada." /> }}
                    />
                </div>

                <Modal
                    title={<Title level={4}>{editingId ? 'Editar Sala' : 'Nova Sala'}</Title>}
                    open={isModalOpen}
                    onOk={handleSave}
                    onCancel={() => setIsModalOpen(false)}
                    okText="Salvar"
                    cancelText="Cancelar"
                    centered
                    okButtonProps={{ style: { backgroundColor: '#000', borderRadius: '6px', height: '40px' } }}
                >
                    <Spin spinning={modalLoading}>
                        <Form form={form} layout="vertical" style={{ marginTop: '20px' }}>
                            <Form.Item name="name" label={<Text strong>Nome da Sala</Text>} rules={[{ required: true, message: 'Insira o nome' }]}>
                                <Input placeholder="Ex: SALA 06" style={{ height: '40px' }} />
                            </Form.Item>

                            <Form.Item name="time_range" label={<Text strong>Horário de Funcionamento</Text>} rules={[{ required: true, message: 'Selecione o horário' }]}>
                                <TimePicker.RangePicker format="HH:mm" style={{ width: '100%', height: '40px' }} placeholder={['Início', 'Fim']} />
                            </Form.Item>

                            <Form.Item name="room_duration" label={<Text strong>Duração (minutos)</Text>} rules={[{ required: true, message: 'Insira a duração' }]}>
                                <Input type="number" placeholder="Ex: 60" suffix={<ClockCircleOutlined />} style={{ height: '40px' }} />
                            </Form.Item>

                            {/* noStyle + shouldUpdate resolve o erro de Warning do useForm */}
                            <Form.Item noStyle shouldUpdate={(prev, curr) => prev.status !== curr.status}>
                                {({ getFieldValue }) => (
                                    <Form.Item name="status" label={<Text strong>Status da Sala</Text>} valuePropName="checked">
                                        <Switch
                                            checkedChildren="Ativo"
                                            unCheckedChildren="Inativo"
                                            style={{ backgroundColor: getFieldValue('status') ? '#52c41a' : '#ff4d4f' }}
                                        />
                                    </Form.Item>
                                )}
                            </Form.Item>
                        </Form>
                    </Spin>
                </Modal>

                <style jsx global>{`
                    .ant-table-thead > tr > th { background-color: transparent !important; border-bottom: 2px solid #f0f0f0 !important; color: #8c8c8c !important; }
                    @media (max-width: 767px) { 
                        .ant-space { width: 100%; }
                        .ant-space-item { width: 100% !important; }
                        .ant-input-affix-wrapper, .ant-btn { width: 100% !important; }
                    }

                    @media (max-width: 767px) {
                        .ant-space { width: 100%; }
                    .ant-space-item { width: 100% !important; }
                    .ant-picker, .ant-input-affix-wrapper, .ant-btn { width: 100% !important; }
                    }
        
                    @media (max-width: 767px) {
                    .ant-space {
                        width: 100%;
                    }
                    .ant-space-item { 
                        width: 100% !important; 
                    }
                    
                    .ant-picker, 
                    .ant-input-affix-wrapper, 
                    .ant-btn:not(.ant-btn-circle) {
                        width: 100% !important;
                    }
                    

                    .ant-btn-circle {
                        width: 32px !important;
                        min-width: 32px !important;
                    }
                    }

                    .ant-modal-confirm-btns {
                    display: flex !important;
                    gap: 12px !important;    
                    width: 100% !important;
                    margin-top: 20px !important;
                    float: none !important;   
                    }
                    .ant-modal-confirm-btns .ant-btn {
                    flex: 1 !important;
                    margin: 0 !important; 
                    border-radius: 8px !important;
                    display: flex !important;
                    align-items: center !important;
                    justify-content: center !important;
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