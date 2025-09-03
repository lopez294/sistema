// Sistema de Proveedor Electrónico
class ProveedorSystem {
    constructor() {
        this.products = JSON.parse(localStorage.getItem('products')) || [];
        this.clients = JSON.parse(localStorage.getItem('clients')) || [];
        this.sales = JSON.parse(localStorage.getItem('sales')) || [];
        this.layaways = JSON.parse(localStorage.getItem('layaways')) || [];
        this.expenses = JSON.parse(localStorage.getItem('expenses')) || [];
        this.monthlyBudget = parseFloat(localStorage.getItem('monthlyBudget')) || 10000;
        this.categories = JSON.parse(localStorage.getItem('categories')) || ['Electrónica', 'Herramientas', 'Repuestos', 'Accesorios'];
        this.cart = [];
        this.selectedDiscount = 0;
        
        this.init();
    }

    init() {
        this.setupNavigation();
        this.setupEventListeners();
        this.updateDate();
        this.updateBudgetStatus();
        this.loadInventory();
        this.loadLayaways();
        this.loadExpenses();
        this.loadCategories();
        this.setupScanner();
    }

    setupNavigation() {
        const navLinks = document.querySelectorAll('.nav-link');
        const sections = document.querySelectorAll('.section');

        navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const targetId = link.getAttribute('href').substring(1);
                
                // Actualizar navegación activa
                navLinks.forEach(l => l.classList.remove('active'));
                link.classList.add('active');
                
                // Mostrar sección correspondiente
                sections.forEach(section => {
                    section.classList.remove('active');
                    if (section.id === targetId) {
                        section.classList.add('active');
                    }
                });
            });
        });
    }

    setupEventListeners() {
        // Formulario de producto
        document.getElementById('product-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addProduct();
        });

        // Formulario de cliente
        document.getElementById('client-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addClient();
        });

        // Formulario de gastos
        document.getElementById('expense-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addExpense();
        });

        // Formulario de apartados
        document.getElementById('layaway-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.createLayaway();
        });

        // Búsqueda de productos en venta
        document.getElementById('search-product').addEventListener('input', (e) => {
            this.searchProducts(e.target.value);
        });

        // Completar venta
        document.getElementById('complete-sale').addEventListener('click', () => {
            this.completeSale();
        });

        // Generar factura
        document.getElementById('generate-invoice').addEventListener('click', () => {
            this.generateInvoice();
        });

        // Escáner de códigos
        document.getElementById('scan-barcode').addEventListener('click', () => {
            this.startScanner();
        });



        // Controles de descuento en venta
        document.querySelectorAll('.btn-discount').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const discount = parseInt(e.target.dataset.discount);
                this.setDiscount(discount);
            });
        });

        // Controles de descuento en apartados
        document.querySelectorAll('#apartados .btn-discount').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const discount = parseInt(e.target.dataset.discount);
                this.calculateLayawayDiscount(discount);
            });
        });

        // Modificar presupuesto mensual
        document.getElementById('update-budget').addEventListener('click', () => {
            this.updateMonthlyBudget();
        });

        // Filtros de inventario
        document.getElementById('inventory-search').addEventListener('input', () => {
            this.filterInventoryByCategory();
        });

        document.getElementById('category-filter').addEventListener('change', () => {
            this.filterInventoryByCategory();
        });

        // Botón para limpiar historial de gastos
        const clearExpensesBtn = document.createElement('button');
        clearExpensesBtn.type = 'button';
        clearExpensesBtn.className = 'btn btn-danger';
        clearExpensesBtn.innerHTML = '<i class="fas fa-trash"></i> Limpiar Historial';
        clearExpensesBtn.onclick = () => this.clearExpensesHistory();
        
        // Insertar el botón después del título de historial de gastos
        const expensesListTitle = document.querySelector('#gastos .expenses-list h3');
        if (expensesListTitle) {
            expensesListTitle.parentNode.insertBefore(clearExpensesBtn, expensesListTitle.nextSibling);
        }

        // Modal de factura
        const modal = document.getElementById('invoice-modal');
        const closeBtn = document.querySelector('.close');
        closeBtn.addEventListener('click', () => {
            modal.style.display = 'none';
        });

        window.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.style.display = 'none';
            }
        });

        // Imprimir factura
        document.getElementById('print-invoice').addEventListener('click', () => {
            this.printInvoice();
        });
    }

    updateDate() {
        const dateElement = document.getElementById('current-date');
        const now = new Date();
        dateElement.textContent = now.toLocaleDateString('es-ES', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    }

    updateBudgetStatus() {
        const budgetElement = document.getElementById('budget-status');
        const spent = this.expenses.reduce((total, expense) => total + expense.amount, 0);
        const available = this.monthlyBudget - spent;
        const percentage = (spent / this.monthlyBudget) * 100;
        
        if (available <= 0) {
            budgetElement.textContent = `🚫 Presupuesto agotado - No puedes gastar más`;
            budgetElement.style.color = '#e74c3c';
        } else if (percentage >= 90) {
            budgetElement.textContent = `⚠️ Presupuesto: ${percentage.toFixed(1)}% usado - Solo $${available.toFixed(2)} disponibles`;
            budgetElement.style.color = '#e74c3c';
        } else if (percentage >= 75) {
            budgetElement.textContent = `⚠️ Presupuesto: ${percentage.toFixed(1)}% usado - $${available.toFixed(2)} disponibles`;
            budgetElement.style.color = '#f39c12';
        } else {
            budgetElement.textContent = `💰 Presupuesto: ${percentage.toFixed(1)}% usado - $${available.toFixed(2)} disponibles`;
            budgetElement.style.color = '#27ae60';
        }

        // Actualizar el presupuesto en el input de modificación
        const budgetInput = document.getElementById('monthly-budget');
        if (budgetInput) {
            budgetInput.placeholder = `Presupuesto actual: $${this.monthlyBudget.toFixed(2)}`;
        }
    }

    addProduct() {
        const product = {
            id: Date.now().toString(),
            name: document.getElementById('product-name').value,
            category: 'Sin Categoría',
            price: parseFloat(document.getElementById('product-price').value),
            stock: parseInt(document.getElementById('product-stock').value),
            location: 'Sin ubicación',
            description: 'Sin descripción',
            barcode: document.getElementById('product-barcode').value || this.generateBarcode(),
            createdAt: new Date().toISOString()
        };

        this.products.push(product);
        this.saveData('products');
        this.loadInventory();
        this.showAlert('Producto registrado exitosamente', 'success');
        document.getElementById('product-form').reset();
    }

    generateBarcode() {
        return 'PROD' + Date.now().toString().slice(-8);
    }

    addClient() {
        const client = {
            id: Date.now().toString(),
            name: document.getElementById('client-name').value,
            email: document.getElementById('client-email').value,
            phone: document.getElementById('client-phone').value,
            address: document.getElementById('client-address').value,
            rfc: document.getElementById('client-rfc').value,
            createdAt: new Date().toISOString()
        };

        this.clients.push(client);
        this.saveData('clients');
        this.updateClientSelects();
        this.showAlert('Cliente registrado exitosamente', 'success');
        document.getElementById('client-form').reset();
    }

    addExpense() {
        const expenseAmount = parseFloat(document.getElementById('expense-amount').value);
        const totalSpent = this.expenses.reduce((total, exp) => total + exp.amount, 0);
        const availableBudget = this.monthlyBudget - totalSpent;
        
        // Validar que no se pueda gastar si el disponible llega a 0
        if (expenseAmount > availableBudget) {
            this.showAlert(`No se puede registrar el gasto. Solo tienes $${availableBudget.toFixed(2)} disponibles.`, 'error');
            return;
        }

        const expense = {
            id: Date.now().toString(),
            description: document.getElementById('expense-description').value,
            amount: expenseAmount,
            category: document.getElementById('expense-category').value,
            date: new Date().toISOString()
        };

        this.expenses.push(expense);
        this.saveData('expenses');
        this.loadExpenses();
        this.updateBudgetStatus();
        this.showAlert('Gasto registrado exitosamente', 'success');
        document.getElementById('expense-form').reset();

        // Verificar si se agotó el presupuesto
        const newTotalSpent = this.expenses.reduce((total, exp) => total + exp.amount, 0);
        if (newTotalSpent >= this.monthlyBudget) {
            this.showAlert('¡Presupuesto agotado! No puedes realizar más gastos.', 'error');
            this.playAlertSound();
        }
    }

    searchProducts(query) {
        const productList = document.getElementById('product-list');
        const filteredProducts = this.products.filter(product => 
            product.name.toLowerCase().includes(query.toLowerCase()) ||
            product.category.toLowerCase().includes(query.toLowerCase()) ||
            product.barcode.includes(query)
        );

        this.displayProducts(filteredProducts);
    }

    // Función para filtrar inventario por categoría
    filterInventoryByCategory() {
        const categoryFilter = document.getElementById('category-filter');
        const selectedCategory = categoryFilter.value;
        const searchQuery = document.getElementById('inventory-search').value;
        
        let filteredProducts = this.products;
        
        // Filtrar por categoría
        if (selectedCategory) {
            filteredProducts = filteredProducts.filter(product => 
                product.category.toLowerCase() === selectedCategory.toLowerCase()
            );
        }
        
        // Filtrar por búsqueda de texto
        if (searchQuery) {
            filteredProducts = filteredProducts.filter(product =>
                product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                product.barcode.includes(searchQuery)
            );
        }
        
        this.displayInventory(filteredProducts);
    }

    displayInventory(products) {
        const tbody = document.getElementById('inventory-body');
        tbody.innerHTML = '';

        products.forEach(product => {
            const row = document.createElement('tr');
            const stockStatus = product.stock === 0 ? 'Agotado' : 
                              product.stock < 5 ? 'Existencia Baja' : 'Disponible';
            const statusClass = product.stock === 0 ? 'error' : 
                               product.stock < 5 ? 'warning' : 'success';

            row.innerHTML = `
                <td>${product.barcode}</td>
                <td>${product.name}</td>
                <td>${product.category}</td>
                <td>$${product.price.toFixed(2)}</td>
                <td>${product.stock}</td>
                <td>${product.location || 'N/A'}</td>
                <td><span class="status ${statusClass}">${stockStatus}</span></td>
            `;
            tbody.appendChild(row);
        });
    }

    displayProducts(products) {
        const productList = document.getElementById('product-list');
        productList.innerHTML = '';

        products.forEach(product => {
            if (product.stock > 0) {
                const productElement = document.createElement('div');
                productElement.className = 'product-item';
                productElement.innerHTML = `
                    <div class="product-info">
                        <h4>${product.name}</h4>
                        <p>Categoría: ${product.category}</p>
                        <p>Precio: $${product.price.toFixed(2)}</p>
                        <p>Existencia: ${product.stock}</p>
                    </div>
                    <div class="product-actions">
                        <div class="price-edit">
                            <label>Precio: $</label>
                            <input type="number" class="price-input" value="${product.price}" step="0.01" min="0">
                        </div>
                        <div class="quantity-edit">
                            <label>Cantidad:</label>
                            <input type="number" class="quantity-input" value="1" min="1" max="${product.stock}">
                        </div>
                        <button class="btn btn-primary" onclick="proveedorSystem.addToCartWithCustomPrice('${product.id}', this)">
                            <i class="fas fa-plus"></i> Agregar
                        </button>
                    </div>
                `;
                productList.appendChild(productElement);
            }
        });
    }

    addToCart(productId) {
        const product = this.products.find(p => p.id === productId);
        if (product && product.stock > 0) {
            const existingItem = this.cart.find(item => item.id === productId);
            if (existingItem) {
                existingItem.quantity++;
            } else {
                this.cart.push({
                    ...product,
                    quantity: 1
                });
            }
            this.updateCart();
            this.showAlert(`${product.name} agregado al carrito`, 'success');
        }
    }

    addToCartWithCustomPrice(productId, buttonElement) {
        const product = this.products.find(p => p.id === productId);
        if (product && product.stock > 0) {
            const productItem = buttonElement.closest('.product-item');
            const customPrice = parseFloat(productItem.querySelector('.price-input').value);
            const customQuantity = parseInt(productItem.querySelector('.quantity-input').value);
            
            if (isNaN(customPrice) || customPrice < 0) {
                this.showAlert('Por favor, ingrese un precio válido', 'error');
                return;
            }
            
            if (isNaN(customQuantity) || customQuantity < 1 || customQuantity > product.stock) {
                this.showAlert('Por favor, ingrese una cantidad válida', 'error');
                return;
            }

            const existingItem = this.cart.find(item => item.id === productId);
            if (existingItem) {
                existingItem.quantity += customQuantity;
            } else {
                this.cart.push({
                    ...product,
                    price: customPrice,
                    quantity: customQuantity
                });
            }
            this.updateCart();
            this.showAlert(`${product.name} agregado al carrito`, 'success');
        }
    }

    updateCart() {
        const cartItems = document.getElementById('cart-items');
        const completeSaleBtn = document.getElementById('complete-sale');
        const generateInvoiceBtn = document.getElementById('generate-invoice');
        
        cartItems.innerHTML = '';
        
        if (this.cart.length === 0) {
            cartItems.innerHTML = '<p>Carrito vacío</p>';
            completeSaleBtn.disabled = true;
            generateInvoiceBtn.disabled = true;
            return;
        }

        this.cart.forEach(item => {
            const itemElement = document.createElement('div');
            itemElement.className = 'cart-item';
            itemElement.innerHTML = `
                <div class="item-info">
                    <h4>${item.name}</h4>
                    <p>$${item.price.toFixed(2)} x ${item.quantity}</p>
                </div>
                <div class="item-actions">
                    <button onclick="proveedorSystem.updateQuantity('${item.id}', -1)" class="btn btn-secondary">-</button>
                    <span>${item.quantity}</span>
                    <button onclick="proveedorSystem.updateQuantity('${item.id}', 1)" class="btn btn-secondary">+</button>
                    <button onclick="proveedorSystem.removeFromCart('${item.id}')" class="btn btn-secondary">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            `;
            cartItems.appendChild(itemElement);
        });

        this.updateCartSummary();
        completeSaleBtn.disabled = false;
        generateInvoiceBtn.disabled = false;
    }

    updateQuantity(productId, change) {
        const item = this.cart.find(item => item.id === productId);
        if (item) {
            item.quantity += change;
            if (item.quantity <= 0) {
                this.removeFromCart(productId);
            } else {
                this.updateCart();
            }
        }
    }

    removeFromCart(productId) {
        this.cart = this.cart.filter(item => item.id !== productId);
        this.updateCart();
    }

    updateCartSummary() {
        const subtotal = this.cart.reduce((total, item) => total + (item.price * item.quantity), 0);
        let discount = 0;
        let discountPercentage = this.selectedDiscount;

        // Aplicar descuento seleccionado
        if (discountPercentage > 0) {
            discount = (subtotal * discountPercentage) / 100;
        }

        const total = subtotal - discount;

        document.getElementById('subtotal').textContent = `$${subtotal.toFixed(2)}`;
        document.getElementById('total').textContent = `$${total.toFixed(2)}`;

        if (discount > 0) {
            document.getElementById('discount-row').style.display = 'flex';
            document.getElementById('discount-amount').textContent = `$${discount.toFixed(2)} (${discountPercentage}%)`;
        } else {
            document.getElementById('discount-row').style.display = 'none';
        }
    }

    completeSale() {
        if (this.cart.length === 0) return;

        const sale = {
            id: Date.now().toString(),
            items: [...this.cart],
            subtotal: this.cart.reduce((total, item) => total + (item.price * item.quantity), 0),
            discount: parseFloat(document.getElementById('discount-amount').textContent.replace('$', '').split(' ')[0]) || 0,
            total: parseFloat(document.getElementById('total').textContent.replace('$', '')),
            date: new Date().toISOString()
        };

        // Actualizar inventario
        this.cart.forEach(cartItem => {
            const product = this.products.find(p => p.id === cartItem.id);
            if (product) {
                product.stock -= cartItem.quantity;
                if (product.stock < 5) {
                    this.showAlert(`¡Existencia baja! ${product.name} tiene solo ${product.stock} unidades`, 'warning');
                }
            }
        });

        this.sales.push(sale);
        this.saveData('sales');
        this.loadInventory();
        
        // Limpiar carrito
        this.cart = [];
        this.selectedDiscount = 0;
        this.updateCart();
        
        // Mostrar factura
        this.showInvoice(sale);
        
        this.showAlert('Venta completada exitosamente', 'success');
    }

    showInvoice(sale) {
        const modal = document.getElementById('invoice-modal');
        const content = document.getElementById('invoice-content');
        
        content.innerHTML = `
            <div class="invoice-header">
                <h2>Factura de Venta</h2>
                <p>Fecha: ${new Date(sale.date).toLocaleDateString('es-ES')}</p>
                <p>Número: ${sale.id}</p>
            </div>
            <div class="invoice-items">
                <table>
                    <thead>
                        <tr>
                            <th>Producto</th>
                            <th>Cantidad</th>
                            <th>Precio</th>
                            <th>Subtotal</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${sale.items.map(item => `
                            <tr>
                                <td>${item.name}</td>
                                <td>${item.quantity}</td>
                                <td>$${item.price.toFixed(2)}</td>
                                <td>$${(item.price * item.quantity).toFixed(2)}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
            <div class="invoice-summary">
                <p><strong>Subtotal:</strong> $${sale.subtotal.toFixed(2)}</p>
                ${sale.discount > 0 ? `<p><strong>Descuento:</strong> $${sale.discount.toFixed(2)}</p>` : ''}
                <p><strong>Total:</strong> $${sale.total.toFixed(2)}</p>
            </div>
        `;
        
        modal.style.display = 'block';
    }

    generateInvoice() {
        if (this.cart.length === 0) {
            this.showAlert('El carrito está vacío', 'error');
            return;
        }

        const sale = {
            id: Date.now().toString(),
            items: [...this.cart],
            subtotal: this.cart.reduce((total, item) => total + (item.price * item.quantity), 0),
            discount: parseFloat(document.getElementById('discount-amount').textContent.replace('$', '').split(' ')[0]) || 0,
            total: parseFloat(document.getElementById('total').textContent.replace('$', '')),
            date: new Date().toISOString()
        };

        this.showInvoice(sale);
    }

    printInvoice() {
        const printContent = document.getElementById('invoice-content').innerHTML;
        const printWindow = window.open('', '_blank');
        printWindow.document.write(`
            <html>
                <head>
                    <title>Factura</title>
                    <style>
                        body { font-family: Arial, sans-serif; margin: 20px; }
                        table { width: 100%; border-collapse: collapse; margin: 20px 0; }
                        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
                        th { background-color: #f2f2f2; }
                        .invoice-header { text-align: center; margin-bottom: 20px; }
                        .invoice-summary { margin-top: 20px; text-align: right; }
                    </style>
                </head>
                <body>
                    ${printContent}
                </body>
            </html>
        `);
        printWindow.document.close();
        printWindow.print();
    }

    createLayaway() {
        const clientId = document.getElementById('layaway-client').value;
        const customProduct = document.getElementById('layaway-product-custom').value;
        const productPrice = parseFloat(document.getElementById('layaway-price').value);
        const amount = parseFloat(document.getElementById('layaway-amount').value);

        const client = this.clients.find(c => c.id === clientId);
        
        if (!client) {
            this.showAlert('Por favor seleccione un cliente válido', 'error');
            return;
        }

        let productName = '';
        if (customProduct.trim()) {
            productName = customProduct.trim();
        } else {
            this.showAlert('Por favor escriba el nombre del producto', 'error');
            return;
        }

        if (!productPrice || productPrice <= 0) {
            this.showAlert('Por favor ingrese un precio válido', 'error');
            return;
        }

        const minimumAmount = productPrice * 0.2;
        if (amount < minimumAmount) {
            this.showAlert(`El monto mínimo debe ser $${minimumAmount.toFixed(2)} (20% del precio)`, 'error');
            return;
        }

        const layaway = {
            id: Date.now().toString(),
            clientId,
            clientName: client.name,
            productId: productId || 'custom',
            productName: productName,
            productPrice: productPrice,
            amount,
            remainingAmount: productPrice - amount,
            createdAt: new Date().toISOString(),
            dueDate: new Date(Date.now() + (3 * 30 * 24 * 60 * 60 * 1000)).toISOString() // 3 meses
        };

        this.layaways.push(layaway);
        this.saveData('layaways');
        this.loadLayaways();
        this.showAlert('Apartado creado exitosamente', 'success');
        document.getElementById('layaway-form').reset();
    }

    calculateLayawayDiscount(percentage) {
        const productPrice = parseFloat(document.getElementById('layaway-price').value);
        if (isNaN(productPrice) || productPrice <= 0) {
            this.showAlert('Por favor ingrese un precio válido primero', 'error');
            return;
        }

        const discount = (productPrice * percentage) / 100;
        const finalPrice = productPrice - discount;

        document.getElementById('layaway-discount-result').style.display = 'block';
        document.getElementById('layaway-final-price').textContent = `$${finalPrice.toFixed(2)}`;

        // Actualizar el precio en el formulario
        document.getElementById('layaway-price').value = finalPrice.toFixed(2);
    }

    loadInventory() {
        this.displayInventory(this.products);
    }

    loadLayaways() {
        const container = document.getElementById('layaway-items');
        container.innerHTML = '';

        this.layaways.forEach(layaway => {
            const daysLeft = Math.ceil((new Date(layaway.dueDate) - new Date()) / (1000 * 60 * 60 * 24));
            const itemElement = document.createElement('div');
            itemElement.className = 'layaway-item';
            itemElement.innerHTML = `
                <h4>${layaway.productName}</h4>
                <p>Cliente: ${layaway.clientName}</p>
                <p>Pagado: $${layaway.amount.toFixed(2)}</p>
                <p>Restante: $${layaway.remainingAmount.toFixed(2)}</p>
                <p>Vence en: ${daysLeft} días</p>
                ${daysLeft < 0 ? '<span class="overdue">VENCIDO</span>' : ''}
            `;
            container.appendChild(itemElement);
        });
    }

    loadExpenses() {
        const container = document.getElementById('expenses-items');
        container.innerHTML = '';

        this.expenses.forEach(expense => {
            const itemElement = document.createElement('div');
            itemElement.className = 'expense-item';
            itemElement.innerHTML = `
                <div class="expense-info">
                    <h4>${expense.description}</h4>
                    <p>Categoría: ${expense.category}</p>
                    <p>Fecha: ${new Date(expense.date).toLocaleDateString('es-ES')}</p>
                </div>
                <div class="expense-amount">
                    $${expense.amount.toFixed(2)}
                </div>
            `;
            container.appendChild(itemElement);
        });

        // Actualizar información del presupuesto
        const totalSpent = this.expenses.reduce((total, exp) => total + exp.amount, 0);
        const available = Math.max(0, this.monthlyBudget - totalSpent); // No permitir números negativos
        const percentage = (totalSpent / this.monthlyBudget) * 100;

        document.getElementById('total-budget').textContent = `$${this.monthlyBudget.toFixed(2)}`;
        document.getElementById('spent-amount').textContent = `$${totalSpent.toFixed(2)}`;
        document.getElementById('available-budget').textContent = `$${available.toFixed(2)}`;
        document.getElementById('budget-percentage').textContent = `${percentage.toFixed(1)}%`;
        document.getElementById('budget-progress-fill').style.width = `${Math.min(percentage, 100)}%`;
        
        // Cambiar color del presupuesto disponible cuando esté agotado
        const availableElement = document.getElementById('available-budget');
        if (available <= 0) {
            availableElement.style.color = '#e74c3c';
            availableElement.style.fontWeight = 'bold';
        } else {
            availableElement.style.color = '#27ae60';
            availableElement.style.fontWeight = 'normal';
        }
    }

    updateClientSelects() {
        const selects = ['layaway-client'];
        selects.forEach(selectId => {
            const select = document.getElementById(selectId);
            if (select) {
                select.innerHTML = '<option value="">Seleccionar cliente</option>';
                this.clients.forEach(client => {
                    const option = document.createElement('option');
                    option.value = client.id;
                    option.textContent = client.name;
                    select.appendChild(option);
                });
            }
        });


    }

    setupScanner() {
        const startBtn = document.getElementById('start-scanner');
        const stopBtn = document.getElementById('stop-scanner');
        const video = document.getElementById('scanner');
        let stream = null;

        startBtn.addEventListener('click', async () => {
            try {
                stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
                video.srcObject = stream;
                video.play();
                startBtn.style.display = 'none';
                stopBtn.style.display = 'inline-block';
                this.scanQR();
            } catch (err) {
                this.showAlert('Error al acceder a la cámara', 'error');
            }
        });

        stopBtn.addEventListener('click', () => {
            if (stream) {
                stream.getTracks().forEach(track => track.stop());
                video.srcObject = null;
                startBtn.style.display = 'inline-block';
                stopBtn.style.display = 'none';
            }
        });
    }

    scanQR() {
        const video = document.getElementById('scanner');
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');

        const scanFrame = () => {
            if (video.videoWidth === 0) return;

            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            context.drawImage(video, 0, 0, canvas.width, canvas.height);

            const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
            const code = jsQR(imageData.data, imageData.width, imageData.height);

            if (code) {
                this.handleScannedCode(code.data);
                return;
            }

            requestAnimationFrame(scanFrame);
        };

        scanFrame();
    }

    handleScannedCode(code) {
        const product = this.products.find(p => p.barcode === code);
        if (product) {
            const details = document.getElementById('product-details');
            details.innerHTML = `
                <h4>${product.name}</h4>
                <p><strong>Categoría:</strong> ${product.category}</p>
                <p><strong>Precio:</strong> $${product.price.toFixed(2)}</p>
                                        <p><strong>Existencia:</strong> ${product.stock}</p>
                <p><strong>Ubicación:</strong> ${product.location || 'N/A'}</p>
                <p><strong>Descripción:</strong> ${product.description || 'Sin descripción'}</p>
            `;
            this.showAlert(`Producto encontrado: ${product.name}`, 'success');
        } else {
            this.showAlert('Código no encontrado en la base de datos', 'error');
        }
    }

    showAlert(message, type = 'info') {
        const container = document.getElementById('alerts-container');
        const alert = document.createElement('div');
        alert.className = `alert ${type}`;
        alert.textContent = message;

        container.appendChild(alert);

        setTimeout(() => {
            alert.remove();
        }, 5000);
    }

    playAlertSound() {
        // Crear un beep simple
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        oscillator.frequency.value = 800;
        gainNode.gain.value = 0.1;

        oscillator.start();
        setTimeout(() => {
            oscillator.stop();
        }, 200);
    }

    saveData(key) {
        localStorage.setItem(key, JSON.stringify(this[key]));
    }

    loadCategories() {
        // Las categorías están predefinidas y no se pueden modificar
        // Esta función se mantiene por compatibilidad pero no hace nada
    }



    editProduct(productId) {
        const product = this.products.find(p => p.id === productId);
        if (product) {
            document.getElementById('edit-product-id').value = product.id;
            document.getElementById('edit-product-name').value = product.name;
            document.getElementById('edit-product-category').value = product.category;
            document.getElementById('edit-product-price').value = product.price;
            document.getElementById('edit-product-stock').value = product.stock;
            document.getElementById('edit-product-location').value = product.location;
            document.getElementById('edit-product-description').value = product.description;
            document.getElementById('edit-product-barcode').value = product.barcode;

            const editModal = document.getElementById('edit-product-modal');
            editModal.style.display = 'block';
        } else {
            this.showAlert('Producto no encontrado', 'error');
        }
    }

    updateProduct() {
        const productId = document.getElementById('edit-product-id').value;
        const product = this.products.find(p => p.id === productId);

        if (product) {
            product.name = document.getElementById('edit-product-name').value;
            product.category = document.getElementById('edit-product-category').value;
            product.price = parseFloat(document.getElementById('edit-product-price').value);
            product.stock = parseInt(document.getElementById('edit-product-stock').value);
            product.location = document.getElementById('edit-product-location').value;
            product.description = document.getElementById('edit-product-description').value;
            product.barcode = document.getElementById('edit-product-barcode').value || this.generateBarcode();

            this.saveData('products');
            this.loadInventory();
            this.showAlert('Producto actualizado exitosamente', 'success');
            document.getElementById('edit-product-modal').style.display = 'none';
        } else {
            this.showAlert('Error al actualizar el producto', 'error');
        }
    }

    deleteProduct(productId) {
        if (confirm('¿Estás seguro de que quieres eliminar este producto?')) {
            this.products = this.products.filter(p => p.id !== productId);
            this.saveData('products');
            this.loadInventory();
            this.showAlert('Producto eliminado exitosamente', 'success');
        }
    }

    setDiscount(percentage) {
        this.selectedDiscount = percentage;
        this.updateCartSummary();
    }

    setCustomDiscount() {
        const customDiscount = parseFloat(document.getElementById('custom-discount').value);
        if (!isNaN(customDiscount) && customDiscount >= 0 && customDiscount <= 100) {
            this.selectedDiscount = customDiscount;
            this.updateCartSummary();
        } else {
            this.showAlert('Por favor, ingrese un porcentaje de descuento válido (0-100)', 'error');
        }
    }

    updateMonthlyBudget() {
        const newBudget = parseFloat(document.getElementById('monthly-budget').value);
        if (!isNaN(newBudget) && newBudget > 0) {
            this.monthlyBudget = newBudget;
            this.saveData('monthlyBudget');
            this.loadExpenses(); // Recargar gastos para actualizar el presupuesto
            this.updateBudgetStatus();
            this.showAlert('Presupuesto actualizado exitosamente', 'success');
            document.getElementById('monthly-budget').value = '';
        } else {
            this.showAlert('Por favor, ingrese un presupuesto válido', 'error');
        }
    }

    clearExpensesHistory() {
        if (confirm('¿Estás seguro de que quieres eliminar todo el historial de gastos? Esta acción no se puede deshacer.')) {
            this.expenses = [];
            this.saveData('expenses');
            this.loadExpenses();
            this.updateBudgetStatus();
            this.showAlert('Historial de gastos eliminado completamente', 'success');
        }
    }
}

// Inicializar el sistema cuando se cargue la página
let proveedorSystem;
document.addEventListener('DOMContentLoaded', () => {
    proveedorSystem = new ProveedorSystem();
});

// Función global para acceder al sistema desde HTML
window.proveedorSystem = null;

