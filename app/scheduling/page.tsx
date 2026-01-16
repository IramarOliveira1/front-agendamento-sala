"use client";

import { useState, useEffect, useCallback } from 'react';
import MainLayout from "../components/MainLayout";
import {
  Table, Input, DatePicker, Button, Row, Col,
  Tag, Typography, Grid, Modal, Form, Select, TimePicker,
  Empty, message,
  Flex
} from 'antd';
import {
  SearchOutlined,
  CheckOutlined,
  CloseOutlined,
  PlusOutlined
} from '@ant-design/icons';

import { useRouter } from 'next/navigation';
import dayjs, { Dayjs } from 'dayjs';
import { useAuth } from '@/contexts/AuthContext';
import api from '@/services/api';
import axios from 'axios';

const { Title, Text } = Typography;
const { useBreakpoint } = Grid;

interface Scheduling {
  id: number;
  date_scheduling: string;
  status: 'PENDING' | 'CONFIRMED' | 'CANCELED';
  client: {
    name: string;
    surname: string;
  };
  room: {
    name: string;
  };
}

type SchedulingStatus = 'CONFIRMED' | 'CANCELED' | 'PENDING';

interface StatusConfig {
  color: string;
  text: string;
  textColor: string;
  borderColor: string;
}

interface SchedulingValues {
  date: Dayjs;
  time: Dayjs;
  id_room: number;
}

export default function SchedulingPage() {
  const screens = useBreakpoint();
  const isMobile = !screens.md;
  const router = useRouter();
  const { user } = useAuth();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form] = Form.useForm();
  const [schedulings, setSchedulings] = useState<Scheduling[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalLogs, setTotalLogs] = useState(0);
  const [searchName, setSearchName] = useState('');
  const [searchDate, setSearchDate] = useState<string | null>(null);
  const [availableRooms, setAvailableRooms] = useState<{ id: number; name: string }[]>([]);
  const [loadingRooms, setLoadingRooms] = useState(false);

  const isFilterDisabled = !searchName.trim() && !searchDate;

  const handleListScheduling = useCallback(async (page: number, name?: string, date?: string | null) => {
    try {
      setLoading(true);
      const response = await api.get("/scheduling/list", {
        params: {
          page,
          limit: 7,
          name: name || undefined,
          date: date || undefined
        }
      });
      setSchedulings(response.data.data);
      setCurrentPage(response.data.pagination.page);
      setTotalLogs(response.data.pagination.total);
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        message.error(error.response?.data?.message ?? "Erro ao tentar listar agendamentos.");
      } else {
        message.error("Ocorreu um erro inesperado.");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    handleListScheduling(1);
  }, [handleListScheduling]);

  const handleFilter = () => {
    setCurrentPage(1);
    handleListScheduling(1, searchName, searchDate);
  };

  const handleUpdateStatus = async (id: number, newStatus: 'CONFIRMED' | 'CANCELED') => {
    const statusText = newStatus === 'CONFIRMED' ? 'APROVAR' : 'CANCELAR';

    Modal.confirm({
      title: `Deseja realmente ${statusText} este agendamento?`,
      content: `Esta ação alterará o status do agendamento para ${newStatus === 'CONFIRMED' ? 'Agendado' : 'Cancelado'}.`,
      okText: 'Sim, confirmar',
      cancelText: 'Voltar',
      centered: true,
      okButtonProps: {
        style: {
          backgroundColor: '#000',
          borderColor: '#000',
          height: '45px',
          flex: 1,
          fontWeight: '600'
        }
      },
      cancelButtonProps: {
        style: {
          height: '45px',
          flex: 1,
          fontWeight: '600',
          color: '#000'
        }
      },
      onOk: async () => {
        try {
          setLoading(true);

          await api.put(`/scheduling/status/${id}`, { status: newStatus });

          message.success(`Agendamento ${newStatus === 'CONFIRMED' ? 'aprovado' : 'cancelado'} com sucesso!`);

          handleListScheduling(currentPage);
        } catch (error: unknown) {
          if (axios.isAxiosError(error)) {
            message.error(error.response?.data?.message ?? "Erro ao tentar atualizar status do agendamentos.");
          } else {
            message.error("Ocorreu um erro inesperado.");
          }
        } finally {
          setLoading(false);
        }
      },
    });
  };

  const handleFinish = async (values: SchedulingValues) => {
    try {
      setLoading(true);
      const response = await api.post('/scheduling/store', {
        date: values.date.format('YYYY-MM-DD'),
        time: values.time.format('HH:mm'),
        id_room: values.id_room
      });

      message.success(response.data.message ?? "Agendamento realizado com sucesso!");
      setIsModalOpen(false);
      form.resetFields();
      handleListScheduling(1, searchName, searchDate);
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        message.error(error.response?.data?.message ?? "Erro ao criar agendamento");
      } else {
        message.error("Ocorreu um erro inesperado.");
      }
    } finally {
      setLoading(false);
    }
  }

  const fetchAvailableRooms = async () => {
    const date = form.getFieldValue('date');
    const time = form.getFieldValue('time');

    if (date && time) {
      try {
        setLoadingRooms(true);
        const response = await api.get('/room/availableRoom', {
          params: {
            date: date.format('YYYY-MM-DD'),
            time: time.format('HH:mm')
          }
        });

        if (response.data.length === 0) {
          message.warning("Nenhuma sala disponível para o horário selecionado.");
        }

        setAvailableRooms(response.data);
      } catch (error: unknown) {
        if (axios.isAxiosError(error)) {
          message.error(error.response?.data?.message ?? "Erro ao carregar salas disponíveis");
        } else {
          message.error("Ocorreu um erro inesperado.");
        }
      } finally {
        setLoadingRooms(false);
      }
    }
  };

  const columns = [
    {
      title: 'Data agendamento',
      dataIndex: 'date_scheduling',
      key: 'date_scheduling',
      width: 200,
      render: (date: string) => dayjs(date).format('DD/MM/YYYY [às] HH:mm'),
    },
    {
      title: 'Nome',
      key: 'name',
      render: (record: Scheduling) => (
        <div>
          <Text strong style={{ display: 'block' }}>{record.client.name} {record.client.surname}</Text>
          <Text type="secondary" style={{ fontSize: '12px' }}>Cliente</Text>
        </div>
      ),
    },
    {
      title: 'Sala de agendamento',
      dataIndex: ['room', 'name'],
      key: 'room',
      render: (roomName: string) => (
        <Tag color="#000" style={{ borderRadius: '15px', padding: '2px 15px', fontWeight: 'bold' }}>
          {roomName}
        </Tag>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: SchedulingStatus) => {
        const statusMap: Record<SchedulingStatus, StatusConfig> = {
          'CONFIRMED': {
            color: '#e6fffb',
            text: 'Agendado',
            textColor: '#13c2c2',
            borderColor: '#87e8de'
          },
          'CANCELED': {
            color: '#fff1f0',
            text: 'Cancelado',
            textColor: '#ff4d4f',
            borderColor: '#ffa39e'
          },
          'PENDING': {
            color: '#f5f5f5',
            text: 'Em análise',
            textColor: '#8c8c8c',
            borderColor: '#d9d9d9'
          },
        };
        const s = statusMap[status] || statusMap['PENDING'];

        return (
          <Tag
            style={{
              backgroundColor: s.color,
              color: s.textColor,
              borderColor: s.borderColor,
              borderRadius: '12px'
            }}
          >
            {s.text}
          </Tag>
        );
      },
    },
    {
      title: 'Ação',
      key: 'action',
      width: 120,
      align: 'center' as const,
      render: (record: Scheduling) => (
        <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
          {record.status !== 'CANCELED' && (
            <Button
              shape="circle"
              icon={<CloseOutlined style={{ fontSize: '12px' }} />}
              style={{
                backgroundColor: '#000',
                color: '#fff',
                border: 'none',
                flexShrink: 0
              }}
              onClick={() => handleUpdateStatus(record.id, 'CANCELED')}
            />
          )}
          {record.status === 'PENDING' && user?.isAdmin && (
            <Button
              shape="circle"
              icon={<CheckOutlined style={{ fontSize: '12px' }} />}
              style={{
                backgroundColor: '#000',
                color: '#fff',
                border: 'none',
                flexShrink: 0
              }}
              onClick={() => handleUpdateStatus(record.id, 'CONFIRMED')}
            />
          )}
        </div>
      )
    },
  ];

  return (
    <MainLayout>
      <div style={{ marginBottom: '32px', textAlign: isMobile ? 'center' : 'left' }}>
        <Title level={2} style={{ margin: 0, fontWeight: 'bold', fontSize: isMobile ? '24px' : '28px' }}>
          Agendamentos
        </Title>
        <Text type="secondary" style={{ fontSize: isMobile ? '14px' : '16px' }}>
          Acompanhe todos os agendamentos de clientes de forma simples
        </Text>
      </div>

      <div style={{ border: '1px solid #f0f0f0', borderRadius: '12px', padding: isMobile ? '16px' : '24px', backgroundColor: '#fff' }}>

        <Row gutter={[16, 24]} align="middle" justify="space-between" style={{ marginBottom: '32px' }}>
          <Col xs={24} lg={18}>
            <Flex
              gap="middle"
              className="filter-container"
              style={{ width: '100%' }}
            >
              <Input
                placeholder="Filtre por nome"
                value={searchName}
                onChange={(e) => setSearchName(e.target.value)}
                prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />}
                style={{ width: isMobile ? '100%' : 350, height: '45px', borderRadius: '8px' }}
                allowClear
                className="input-search"
              />

              <DatePicker
                placeholder="Data"
                format="DD/MM/YYYY"
                value={searchDate ? dayjs(searchDate) : null}
                style={{ width: isMobile ? '100%' : 180, height: '45px', borderRadius: '8px' }}
                onChange={(date) => setSearchDate(date ? date.format('YYYY-MM-DD') : null)}
              />

              <Button
                type="primary"
                icon={<SearchOutlined />}
                onClick={handleFilter}
                disabled={isFilterDisabled}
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
                    setSearchDate(null);
                    setCurrentPage(1);
                    handleListScheduling(1);
                  }}
                  style={{ backgroundColor: '#595959', height: '45px', }}
                >
                  Limpar filtro
                </Button>
              )}
            </Flex>
          </Col>

          <Col xs={24} lg={6} style={{ textAlign: isMobile ? 'center' : 'right' }}>
            {user?.isAdmin ? (
              <Button type="primary" block={isMobile} onClick={() => router.push('/salas')}
                style={{ backgroundColor: '#000', borderRadius: '8px', height: '45px', fontWeight: 'bold' }}>
                Ajustes de agendamento
              </Button>
            ) : (
              <Button type="primary" block={isMobile} icon={<PlusOutlined />} onClick={() => setIsModalOpen(true)}
                style={{ backgroundColor: '#000', borderRadius: '8px', height: '45px', fontWeight: 'bold' }}>
                Novo agendamento
              </Button>
            )}
          </Col>
        </Row>

        <Table
          columns={columns}
          dataSource={schedulings}
          rowKey="id"
          loading={loading}
          pagination={{
            current: currentPage,
            total: totalLogs,
            pageSize: 7,
            onChange: (page) => handleListScheduling(page),
          }}
          scroll={{ x: 800 }}
          locale={{ emptyText: <Empty description="Nenhum agendamento encontrado" /> }}
          rowClassName={(record) => {
            if (record.status === 'CONFIRMED') return 'row-agendado';
            if (record.status === 'CANCELED') return 'row-cancelado';
            return 'row-analise';
          }}
        />
      </div>

      <Modal
        title="Novo Agendamento"
        open={isModalOpen}
        onCancel={() => {
          setIsModalOpen(false);
          form.resetFields();
          setAvailableRooms([]);
        }}
        onOk={() => form.submit()}
        okButtonProps={{ style: { backgroundColor: '#000', borderColor: '#000' } }}
        footer={[
          <div key="footer-btns" style={{ display: 'flex', gap: '12px' }}>
            <Button
              onClick={() => {
                setIsModalOpen(false);
                form.resetFields();
              }}
              style={{
                flex: 1,
                height: '45px',
                borderRadius: '8px',
                fontWeight: '600'
              }}
            >
              Cancelar
            </Button>
            <Button
              type="primary"
              onClick={() => form.submit()}
              loading={loading}
              style={{
                flex: 1,
                height: '45px',
                backgroundColor: '#000',
                borderColor: '#000',
                borderRadius: '8px',
                fontWeight: '600'
              }}
            >
              Confirmar Agendamento
            </Button>
          </div>
        ]}
      >
        <Form form={form} layout="vertical" onFinish={handleFinish} style={{ marginTop: 20 }}>

          <Form.Item name="date" label="Data agendamento" rules={[{ required: true, message: 'Selecione a data' }]}>
            <DatePicker
              style={{ width: '100%' }}
              format="DD/MM/YYYY"
              onChange={fetchAvailableRooms}
            />
          </Form.Item>

          <Form.Item name="time" label="Horário" rules={[{ required: true, message: 'Selecione o horário' }]}>
            <TimePicker
              style={{ width: '100%' }}
              format="HH:mm"
              onChange={fetchAvailableRooms}
            />
          </Form.Item>

          <Form.Item name="id_room" label="Sala" rules={[{ required: true, message: 'Selecione a sala' }]}>
            <Select
              placeholder="Selecione a sala"
              loading={loadingRooms}
              disabled={availableRooms.length === 0}
            >
              {availableRooms.map(room => (
                <Select.Option key={room.id} value={room.id}>
                  {room.name}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>

        </Form>
      </Modal>

      <style jsx global>{`
        .ant-table-thead > tr > th { background-color: transparent !important; border-bottom: 2px solid #f0f0f0 !important; color: #8c8c8c !important; }
        .ant-table-tbody > tr:hover > td { background: #fafafa !important; }
        .row-agendado { background-color: #F2FFFD !important; }
        .row-cancelado { background-color: #FFF3F3 !important; }
        .row-analise { background-color: #ffffff !important; }

        .ant-table-thead > tr > th { 
          background-color: transparent !important; 
          border-bottom: 2px solid #f0f0f0 !important; 
          color: #8c8c8c !important; 
          font-weight: 500 !important;
        }

        .ant-table-tbody > tr > td {
          border-bottom: 1px solid #f0f0f0 !important;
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
  );
}