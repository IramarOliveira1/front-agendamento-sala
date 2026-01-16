import { CalendarOutlined, UserOutlined, FileTextOutlined, BulbOutlined, UserSwitchOutlined } from '@ant-design/icons';
import type { MenuProps } from 'antd';

type MenuItem = Required<MenuProps>['items'][number] & {
    hidden?: boolean;
};

export const getMenuItems = (isAdmin: boolean): MenuItem[] => {
    return [
        {
            key: '/agendamentos',
            icon: <CalendarOutlined />,
            label: 'Agendamentos',
        },
        {
            key: '/clientes',
            icon: <UserOutlined />,
            label: 'Clientes',
            hidden: !isAdmin,
        },
        {
            key: '/logs',
            icon: <FileTextOutlined />,
            label: 'Logs',
        },
        {
            key: '/salas',
            icon: <BulbOutlined />,
            label: 'Salas',
            hidden: !isAdmin,
        },
        {
            key: '/minha-conta',
            icon: <UserSwitchOutlined />,
            label: 'Minha Conta',
            hidden: isAdmin,
        },
    ];
};