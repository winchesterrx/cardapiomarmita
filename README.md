# 🍱 Sistema de Gestão de Marmitaria

## Estrutura do Projeto

```
newteste/
├── backend/     → API Node.js + Express (porta 3001)
└── frontend/    → React + Tailwind CSS (porta 5173)
```

---

## ▶️ Como Rodar

### 1. Configurar o banco de dados
- Abra o phpMyAdmin (ou similar) no banco `marmitas`
- Execute o arquivo `backend/schema.sql` **inteiro**
- Isso criará todas as tabelas e inserirá os dados de exemplo

### 2. Iniciar o Backend
```bash
cd backend
npm install
npm run dev
```
> Rodará em: http://localhost:3001

### 3. Iniciar o Frontend (em outro terminal)
```bash
cd frontend
npm install
npm run dev
```
> Abrirá em: http://localhost:5173

---

## 🔐 Credenciais Admin Padrão
- **URL:** http://localhost:5173/admin/login
- **Usuário:** `admin`
- **Senha:** `admin123`

> ⚠️ Troque a senha no arquivo `backend/.env` → `ADMIN_PASSWORD`

---

## 📱 WhatsApp
Para alterar o número de WhatsApp da marmitaria, edite a linha no arquivo:
`frontend/src/pages/Checkout.jsx` → `const WHATSAPP_NUMBER = '5511999999999';`

---

## 🗄️ Banco de Dados (MySQL)
| Campo | Valor |
|-------|-------|
| Host | marmitas.mysql.uhserver.com |
| Banco | marmitas |
| Usuário | marmitas |

---

## 📋 Tabelas Criadas
| Tabela | Descrição |
|--------|-----------|
| `products` | Produtos (marmitas e bebidas) |
| `daily_menus` | Cardápio do dia |
| `menu_items` | Itens do cardápio (produto + tamanho + preço) |
| `orders` | Pedidos dos clientes |
| `order_items` | Itens de cada pedido |
| `admin_users` | Usuários administradores |

---

## 🍱 Dados de Exemplo Incluídos
**Marmitas:** Tradicional, Fit, Especial, Vegana, do Chef  
**Bebidas:** Coca-Cola (Lata/1L/2L), Fanta (Laranja/Uva), Água (500ml/1,5L), Suco Natural, Guaraná  
**Cardápios:** 17/07, 18/07, 19/07 — com marmitas P=R$18 / M=R$20 / G=R$22

---

## 🛤️ Rotas
| URL | Descrição |
|-----|-----------|
| `/` | Cardápio do dia (público, mobile) |
| `/checkout` | Finalizar pedido via WhatsApp |
| `/admin/login` | Login admin |
| `/admin` | Dashboard de pedidos (Kanban) |
| `/admin/cardapio` | Montar cardápio + CRUD de produtos |
| `/admin/relatorio` | Relatório de cozinha |
