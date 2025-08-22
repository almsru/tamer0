// تهيئة AOS Animation
AOS.init({
    duration: 1000,
    once: true,
    offset: 100
});

// المتغيرات العامة
let currentSection = 'home';
let fabrics = [];

// إظهار/إخفاء الأقسام
function showSection(sectionId) {
    // إخفاء جميع الأقسام
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });
    
    // إظهار القسم المطلوب
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.classList.add('active');
        currentSection = sectionId;
        
        // تحميل البيانات إذا لزم الأمر
        if (sectionId === 'trader' || sectionId === 'viewer') {
            loadFabrics();
        }
    }
}

// تحميل الأقمشة من الخادم
async function loadFabrics() {
    try {
        const response = await fetch('/api/fabrics');
        if (response.ok) {
            fabrics = await response.json();
            displayFabrics();
        } else {
            throw new Error('فشل في تحميل الأقمشة');
        }
    } catch (error) {
        console.error('خطأ في تحميل الأقمشة:', error);
        showNotification('خطأ في تحميل الأقمشة', 'error');
    }
}

// عرض الأقمشة في الجدول والمعرض
function displayFabrics() {
    displayFabricsTable();
    displayFabricsGallery();
}

// عرض الأقمشة في جدول التجار
function displayFabricsTable() {
    const tableBody = document.getElementById('fabricsTableBody');
    if (!tableBody) return;
    
    tableBody.innerHTML = '';
    
    if (fabrics.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="5" class="p-8 text-center text-gray-500">
                    <i class="fas fa-inbox text-4xl mb-4 block"></i>
                    لا توجد أقمشة مضافة بعد
                </td>
            </tr>
        `;
        return;
    }
    
    fabrics.forEach(fabric => {
        const row = document.createElement('tr');
        row.className = 'hover:bg-gray-50 transition-colors';
        row.innerHTML = `
            <td class="p-4 font-semibold text-gray-800">${fabric.name}</td>
            <td class="p-4">
                <span class="px-3 py-1 bg-gray-200 rounded-full text-sm">${fabric.color}</span>
            </td>
            <td class="p-4 font-bold text-blue-600">${fabric.quantity}</td>
            <td class="p-4">
                <img src="${fabric.image_path}" alt="${fabric.name}" 
                     class="w-16 h-16 object-cover rounded-lg shadow-md">
            </td>
            <td class="p-4">
                <div class="flex space-x-2 space-x-reverse">
                    <button onclick="editFabric(${fabric.id})" 
                            class="bg-yellow-400 text-gray-800 px-3 py-2 rounded-lg hover:bg-yellow-500 transition-colors">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button onclick="deleteFabric(${fabric.id})" 
                            class="bg-red-500 text-white px-3 py-2 rounded-lg hover:bg-red-600 transition-colors">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

// عرض الأقمشة في معرض المشاهدين
function displayFabricsGallery() {
    const gallery = document.getElementById('fabricsGallery');
    if (!gallery) return;
    
    gallery.innerHTML = '';
    
    if (fabrics.length === 0) {
        gallery.innerHTML = `
            <div class="col-span-full text-center py-12">
                <i class="fas fa-images text-6xl text-gray-300 mb-4"></i>
                <p class="text-xl text-gray-500">لا توجد أقمشة متاحة للعرض</p>
            </div>
        `;
        return;
    }
    
    fabrics.forEach((fabric, index) => {
        const card = document.createElement('div');
        card.className = 'fabric-card card-hover overflow-hidden';
        card.setAttribute('data-aos', 'fade-up');
        card.setAttribute('data-aos-delay', (index * 100).toString());
        
        card.innerHTML = `
            <div class="relative overflow-hidden">
                <img src="${fabric.image_path}" alt="${fabric.name}" 
                     class="w-full h-80 object-cover transition-transform duration-500 hover:scale-110">
                <div class="absolute top-4 right-4 bg-yellow-400 text-gray-800 px-3 py-1 rounded-full text-sm font-bold">
                    متوفر
                </div>
            </div>
            <div class="p-6">
                <h3 class="text-2xl font-bold text-gray-800 mb-3">${fabric.name}</h3>
                <div class="flex items-center justify-between mb-4">
                    <span class="text-gray-600">اللون: <span class="font-semibold">${fabric.color}</span></span>
                    <span class="text-blue-600 font-bold">الكمية: ${fabric.quantity}</span>
                </div>
                <div class="flex items-center justify-between">
                    <span class="text-sm text-gray-500">
                        <i class="fas fa-calendar ml-1"></i>
                        ${new Date(fabric.created_at).toLocaleDateString('ar-EG')}
                    </span>
                    <button onclick="contactTrader(${fabric.id})" 
                            class="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-2 rounded-full hover:from-blue-700 hover:to-purple-700 transition-all">
                        <i class="fas fa-phone ml-2"></i>
                        تواصل
                    </button>
                </div>
            </div>
        `;
        
        gallery.appendChild(card);
    });
}

// إضافة قماش جديد
async function addFabric(formData) {
    try {
        const response = await fetch('/api/fabrics', {
            method: 'POST',
            body: formData
        });
        
        if (response.ok) {
            const result = await response.json();
            showNotification('تم إضافة القماش بنجاح!', 'success');
            clearForm();
            loadFabrics();
        } else {
            const error = await response.json();
            throw new Error(error.error || 'خطأ في إضافة القماش');
        }
    } catch (error) {
        console.error('خطأ في إضافة القماش:', error);
        showNotification(error.message, 'error');
    }
}

// حذف قماش
async function deleteFabric(id) {
    if (!confirm('هل أنت متأكد من حذف هذا القماش؟')) {
        return;
    }
    
    try {
        const response = await fetch(`/api/fabrics/${id}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            showNotification('تم حذف القماش بنجاح!', 'success');
            loadFabrics();
        } else {
            const error = await response.json();
            throw new Error(error.error || 'خطأ في حذف القماش');
        }
    } catch (error) {
        console.error('خطأ في حذف القماش:', error);
        showNotification(error.message, 'error');
    }
}

// تعديل قماش
function editFabric(id) {
    const fabric = fabrics.find(f => f.id === id);
    if (!fabric) return;
    
    // ملء النموذج بالبيانات
    document.getElementById('fabricName').value = fabric.name;
    document.getElementById('fabricColor').value = fabric.color;
    document.getElementById('fabricQuantity').value = fabric.quantity;
    
    // إظهار معاينة الصورة الحالية
    const previewDiv = document.getElementById('imagePreview');
    const previewImg = document.getElementById('previewImg');
    previewDiv.classList.remove('hidden');
    previewImg.src = fabric.image_path;
    
    // تغيير زر الإضافة إلى تحديث
    const submitBtn = document.querySelector('#addFabricForm button[type="submit"]');
    submitBtn.innerHTML = '<i class="fas fa-save ml-2"></i> تحديث القماش';
    submitBtn.onclick = (e) => updateFabric(e, id);
    
    // التمرير إلى النموذج
    document.getElementById('addFabricForm').scrollIntoView({ behavior: 'smooth' });
}

// تحديث قماش
async function updateFabric(e, id) {
    e.preventDefault();
    
    const formData = new FormData();
    formData.append('name', document.getElementById('fabricName').value);
    formData.append('color', document.getElementById('fabricColor').value);
    formData.append('quantity', document.getElementById('fabricQuantity').value);
    
    const imageFile = document.getElementById('fabricImage').files[0];
    if (imageFile) {
        formData.append('image', imageFile);
    }
    
    try {
        const response = await fetch(`/api/fabrics/${id}`, {
            method: 'PUT',
            body: formData
        });
        
        if (response.ok) {
            showNotification('تم تحديث القماش بنجاح!', 'success');
            clearForm();
            loadFabrics();
        } else {
            const error = await response.json();
            throw new Error(error.error || 'خطأ في تحديث القماش');
        }
    } catch (error) {
        console.error('خطأ في تحديث القماش:', error);
        showNotification(error.message, 'error');
    }
}

// تفريغ النموذج
function clearForm() {
    document.getElementById('addFabricForm').reset();
    document.getElementById('imagePreview').classList.add('hidden');
    
    // إعادة زر الإضافة
    const submitBtn = document.querySelector('#addFabricForm button[type="submit"]');
    submitBtn.innerHTML = '<i class="fas fa-plus ml-2"></i> إضافة القماش';
    submitBtn.onclick = null;
}

// معاينة الصورة
function setupImagePreview() {
    const imageInput = document.getElementById('fabricImage');
    const imageUploadArea = document.getElementById('imageUploadArea');
    const imagePreview = document.getElementById('imagePreview');
    const previewImg = document.getElementById('previewImg');
    
    // معاينة عند اختيار ملف
    imageInput.addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(e) {
                previewImg.src = e.target.result;
                imagePreview.classList.remove('hidden');
            };
            reader.readAsDataURL(file);
        }
    });
    
    // Drag and Drop
    imageUploadArea.addEventListener('click', () => imageInput.click());
    
    imageUploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        imageUploadArea.classList.add('dragover');
    });
    
    imageUploadArea.addEventListener('dragleave', () => {
        imageUploadArea.classList.remove('dragover');
    });
    
    imageUploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        imageUploadArea.classList.remove('dragover');
        
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            imageInput.files = files;
            imageInput.dispatchEvent(new Event('change'));
        }
    });
}

// التواصل مع التاجر
function contactTrader(fabricId) {
    const fabric = fabrics.find(f => f.id === fabricId);
    if (!fabric) return;
    
    const message = `مرحباً، أنا مهتم بشراء قماش ${fabric.name} باللون ${fabric.color}`;
    const whatsappUrl = `https://wa.me/201016977491?text=${encodeURIComponent(message)}`;
    
    window.open(whatsappUrl, '_blank');
}

// إظهار الإشعارات
function showNotification(message, type = 'info') {
    // إنشاء عنصر الإشعار
    const notification = document.createElement('div');
    notification.className = `fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg max-w-sm transform transition-all duration-300 translate-x-full`;
    
    const icon = type === 'success' ? 'fas fa-check-circle' : 
                 type === 'error' ? 'fas fa-exclamation-circle' : 
                 'fas fa-info-circle';
    
    const bgColor = type === 'success' ? 'bg-green-500' : 
                   type === 'error' ? 'bg-red-500' : 
                   'bg-blue-500';
    
    notification.innerHTML = `
        <div class="flex items-center ${bgColor} text-white p-4 rounded-lg">
            <i class="${icon} text-xl ml-3"></i>
            <span class="flex-1">${message}</span>
            <button onclick="this.parentElement.parentElement.remove()" class="text-white hover:text-gray-200">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    // إظهار الإشعار
    setTimeout(() => {
        notification.classList.remove('translate-x-full');
    }, 100);
    
    // إخفاء الإشعار تلقائياً
    setTimeout(() => {
        notification.classList.add('translate-x-full');
        setTimeout(() => {
            if (notification.parentElement) {
                notification.remove();
            }
        }, 300);
    }, 5000);
}

// إعداد النماذج
function setupForms() {
    const addFabricForm = document.getElementById('addFabricForm');
    if (addFabricForm) {
        addFabricForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const formData = new FormData();
            formData.append('name', document.getElementById('fabricName').value);
            formData.append('color', document.getElementById('fabricColor').value);
            formData.append('quantity', document.getElementById('fabricQuantity').value);
            
            const imageFile = document.getElementById('fabricImage').files[0];
            if (imageFile) {
                formData.append('image', imageFile);
            }
            
            await addFabric(formData);
        });
    }
}

// تهيئة التطبيق
document.addEventListener('DOMContentLoaded', function() {
    console.log('تم تحميل الموقع بنجاح!');
    
    // إعداد النماذج
    setupForms();
    setupImagePreview();
    
    // تحميل الأقمشة إذا كان المستخدم في قسم التجار أو المشاهدين
    if (currentSection === 'trader' || currentSection === 'viewer') {
        loadFabrics();
    }
    
    // إضافة تأثيرات إضافية
    addScrollEffects();
});

// تأثيرات التمرير
function addScrollEffects() {
    // تأثير التمرير على الشريط العلوي
    window.addEventListener('scroll', () => {
        const nav = document.querySelector('nav');
        if (window.scrollY > 100) {
            nav.classList.add('glass-effect');
        } else {
            nav.classList.remove('glass-effect');
        }
    });
    
    // تأثير التمرير السلس
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// تحسين الأداء
window.addEventListener('load', () => {
    // تحميل الصور بشكل تدريجي
    const images = document.querySelectorAll('img[data-src]');
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.classList.remove('lazy');
                imageObserver.unobserve(img);
            }
        });
    });
    
    images.forEach(img => imageObserver.observe(img));
});
