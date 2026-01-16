"use client";

import React, { useState } from "react";
import {
    Layout,
    Menu,
    Space,
    Avatar,
    Typography,
    Image,
    Divider,
    ConfigProvider,
    Dropdown,
} from "antd";
import {
    UserOutlined,
    LogoutOutlined,
    CloseOutlined,
    MenuOutlined
} from "@ant-design/icons";
import { useRouter, usePathname } from "next/navigation";
import { getMenuItems } from "../../config/menuItems";
import { useAuth } from "../../contexts/AuthContext";

const { Sider, Content } = Layout;
const { Text } = Typography;

export default function MainLayout({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    const pathname = usePathname();
    const [collapsed, setCollapsed] = useState(true);
    const { user, logout } = useAuth();

    const menuItems = getMenuItems(!!user?.isAdmin).filter((item) => !item.hidden);

    return (
        <Layout style={{ minHeight: "100vh", flexDirection: "row" }}>
            <ConfigProvider
                theme={{
                    components: {
                        Menu: {
                            itemSelectedBg: "#000",
                            itemSelectedColor: "#fff",
                            itemColor: "#595959",
                            itemBorderRadius: 8,
                            fontSize: 16,
                        },
                    },
                }}
            >
                {/* BOTÃO HAMBÚRGUER (MOBILE) */}
                {collapsed && (
                    <div
                        className="mobile-trigger"
                        onClick={() => setCollapsed(false)}
                        style={{
                            position: 'fixed',
                            top: '15px',
                            left: '15px',
                            zIndex: 9999,
                            background: '#fff',
                            padding: '10px',
                            borderRadius: '8px',
                            border: '1px solid #ddd',
                            display: 'flex',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                        }}
                    >
                        <MenuOutlined style={{ fontSize: '20px', color: '#000' }} />
                    </div>
                )}

                <Sider
                    trigger={null}
                    collapsible
                    collapsed={false} // Mantém o conteúdo (ícone + texto) sempre visível
                    width={280}
                    className="responsive-sider"
                    style={{
                        backgroundColor: "#f6f4f1",
                        height: '100vh',
                    }}
                >
                    {/* HEADER DO SIDEBAR */}
                    <div style={{ padding: "30px 24px", display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Image src="/group.svg" alt="Logo" width={40} preview={false} />
                        <div className="close-x" onClick={() => setCollapsed(true)} style={{ cursor: 'pointer', padding: '5px' }}>
                            <CloseOutlined style={{ fontSize: '22px', color: '#000' }} />
                        </div>
                    </div>

                    {/* DIVIDER PROTEGIDO (Não vaza para fora) */}
                    <div style={{ padding: '0 24px', width: '100%', boxSizing: 'border-box' }}>
                        <Divider style={{ backgroundColor: "#D7D7D7", margin: 0, minWidth: '100%' }} />
                    </div>

                    <Menu
                        mode="inline"
                        selectedKeys={[pathname]}
                        items={menuItems}
                        onClick={({ key }) => {
                            router.push(key);
                            if (window.innerWidth < 992) setCollapsed(true);
                        }}
                        style={{
                            backgroundColor: "transparent",
                            borderRight: 0,
                            marginTop: '20px',
                            padding: '0 8px'
                        }}
                    />

                    {/* PERFIL NO RODAPÉ */}
                    {user && (
                        <div style={{
                            position: "absolute",
                            bottom: 0,
                            width: "100%",
                            padding: "20px 24px",
                            borderTop: "1px solid #e8e8e8",
                            backgroundColor: "#f6f4f1"
                        }}>
                            <Dropdown trigger={["click"]} placement="topRight" menu={{ items: [{ key: "logout", icon: <LogoutOutlined />, label: "Sair", onClick: logout }] }}>
                                <div style={{ cursor: 'pointer' }}>
                                    <Space size="middle">
                                        <Avatar size="large" icon={<UserOutlined />} style={{ backgroundColor: '#000' }} />
                                        <div className="user-info-text">
                                            <Text strong style={{ display: 'block', fontSize: '14px' }}>{user.name}</Text>
                                            <Text type="secondary" style={{ fontSize: '12px' }}>{user.isAdmin ? "Admin" : "Cliente"}</Text>
                                        </div>
                                    </Space>
                                </div>
                            </Dropdown>
                        </div>
                    )}
                </Sider>

                <Layout style={{ backgroundColor: "#fff" }}>
                    <Content style={{ padding: "24px", position: 'relative' }}>
                        {/* Espaçador para o título não bater no botão mobile */}
                        <div className="spacer-mobile" style={{ height: '60px', display: 'none' }} />
                        {children}
                    </Content>
                </Layout>
            </ConfigProvider>

            <style jsx global>{`
                /* REGRAS GERAIS PARA MOBILE */
                @media (max-width: 991px) {
                    .responsive-sider {
                        position: fixed !important;
                        z-index: 10000 !important;
                        left: 0 !important;
                        top: 0 !important;
                        width: 100% !important;
                        max-width: 100% !important;
                        min-width: 100% !important;
                        transform: ${collapsed ? 'translateX(-100%)' : 'translateX(0)'};
                        transition: transform 0.4s cubic-bezier(0.4, 0, 0.2, 1) !important;
                        overflow-x: hidden !important;
                    }
                    
                    /* Impede o conteúdo interno de vazar */
                    .ant-layout-sider-children {
                        width: 100% !important;
                        overflow-x: hidden !important;
                    }

                    .spacer-mobile { 
                        display: block !important; 
                    }
                    
                    body { 
                        overflow: ${!collapsed ? 'hidden' : 'auto'}; 
                    }
                }

                /* REGRAS GERAIS PARA DESKTOP */
                @media (min-width: 992px) {
                    .mobile-trigger, .close-x { 
                        display: none !important; 
                    }
                    .responsive-sider {
                        position: sticky !important;
                        top: 0;
                        transform: none !important;
                        border-right: 1px solid #f0f0f0;
                    }
                    /* Garante visibilidade total do Menu */
                    .ant-menu-title-content {
                        opacity: 1 !important;
                        display: inline-block !important;
                        margin-left: 8px !important;
                    }
                    .ant-menu-item {
                        padding-left: 24px !important;
                        display: flex !important;
                        align-items: center !important;
                    }
                }
            `}</style>
        </Layout>
    );
}