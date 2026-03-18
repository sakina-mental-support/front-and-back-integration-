# توثيق الباك إند (Sakina Backend Architecture)

هذا الملف بيشرح بنية الباك إند الخاصة بتطبيق Sakina، وكل فولدر بيعمل إيه بالتفصيل، وإزاي الملفات متوصلة ببعض. 

تم تصميم الباك إند بنظام **Layered Architecture** (بنية الطبقات) عشان نفصل الكود ونخليه مرتب وسهل في التعديل:
1. **Routes (المسارات):** بتستقبل الطلبات من الفرونت إند (Requests).
2. **Services (الخدمات/المنطق الأساسي):** فيها الشغل والشروط الحقيقية (Business Logic).
3. **Models (قواعد البيانات):** بتشكل شكل البيانات اللي بتتحفظ في MongoDB.

---

## 📂 شرح الفولدرات والملفات

### 1. [server.js](file:///d:/sakina-backend-main/sakina-backend-main/server.js) (الملف الرئيسي)
ده نقطة البداية لتشغيل السيرفر.
- بيشغل Express server.
- بيفعل الـ `cors` عشان يسمح للفرونت إند يتواصل معاه، وبيفعل استقبال البيانات بصيغة JSON.
- بيتصل بقاعدة البيانات **MongoDB** عن طريق `mongoose.connect`.
- بيجمع كل الـ Routes (المسارات) في مكان واحد (مثلاً أي طلب بيبدأ بـ `/api/users` بيتحول لملف `userRoutes`).
- فيه `errorHandler` عشان لو حصل أي إيرور في السيرفر ميقعش، ويرجع رسالة واضحة.

---

### 2. `models/` (الجداول/قواعد البيانات)
الفولدر ده مسؤول عن تحديد شكل البيانات (Schemas) في قاعدة بيانات MongoDB:
- **[User.js](file:///d:/sakina-backend-main/sakina-backend-main/models/User.js):** بيحدد بيانات المستخدم زي (الاسم، الإيميل، الباسورد، جهة اتصال الطوارئ، وحالة الخطورة `isHighRisk`).
- **[Mood.js](file:///d:/sakina-backend-main/sakina-backend-main/models/Mood.js):** بيسجل حالة المستخدم المزاجية (مستوى المزاج من 1 لـ 10، وملاحظات، ومربوط برقم تعريف المستخدم).
- **[Survey.js](file:///d:/sakina-backend-main/sakina-backend-main/models/Survey.js):** بيحفظ إجابات التقييم المبدئي للمستخدم (زي مستوى التوتر، الأهداف، الأنشطة المفضلة).

---

### 3. `routes/` (المسارات/الـ Endpoints)
الفولدر ده وظيفته يستقبل الطلب من الفرونت إند، يجهزه، ويبعته لملفات الـ Services عشان تنفذه:
- **[userRoutes.js](file:///d:/sakina-backend-main/sakina-backend-main/routes/userRoutes.js):** فيه مسارات التسجيل (`/register`)، تسجيل الدخول (`/login`)، وعرض البروفايل (`/profile`). (مسار البروفايل محمي بـ `authMiddleware` يعني لازم المستخدم يكون عامل لوج إن).
- **[moodRoutes.js](file:///d:/sakina-backend-main/sakina-backend-main/routes/moodRoutes.js):** مسارات لإضافة حالة مزاجية جديدة أو عرض الحالات القديمة.
- **[surveyRoutes.js](file:///d:/sakina-backend-main/sakina-backend-main/routes/surveyRoutes.js):** مسارات لإنشاء الـ Survey (التقييم) أو قراءته للحساب.
- **[exerciseRoutes.js](file:///d:/sakina-backend-main/sakina-backend-main/routes/exerciseRoutes.js):** (مسؤول عن التمارين والنصائح).

---

### 4. `services/` (منطق الشغل - Business Logic)
أهم فولدر في الباك إند، فيه الأكواد اللي بتعمل الشغل الفعلي عشان ملفات الـ Routes تفضل نظيفة:
- **[userService.js](file:///d:/sakina-backend-main/sakina-backend-main/services/userService.js):** 
  - في التسجيل: بيتأكد إن الإيميل مش متسجل قبل كده، بيشفر الباسورد بـ `bcrypt`، وبيحفظ المستخدم في الداتا بيز.
  - في اللوج إن: بيتأكد من الإيميل والباسورد، وبيعمل **JWT Token** (مفتاح سري) بيبعته للفرونت إند عشان يفضل المستخدم عامل تسجيل دخول.
- **[moodService.js](file:///d:/sakina-backend-main/sakina-backend-main/services/moodService.js):** 
  - لما المستخدم يضيف حالته المزاجية، السيرفيس بتسجلها، وبعدين **بتحسب متوسط المزاج في آخر 7 أيام**. 
  - لو المتوسط أقل من 2 (مزاج سيئ جداً)، بتعدل حالة المستخدم لـ `isHighRisk = true` (خطر عالي).
- **[surveyService.js](file:///d:/sakina-backend-main/sakina-backend-main/services/surveyService.js):** بتتأكد إن المستخدم معندوش تقييم قديم عشان متعملش تكرار، وبتحفظ التقييم الجديد.
- **[recommendationService.js](file:///d:/sakina-backend-main/sakina-backend-main/services/recommendationService.js):** بتعتمد على بيانات الـ Survey ومستوى خطورة الحالة (`isHighRisk`) عشان تقترح نصائح أو تمارين للمستخدم.

---

### 5. `middleware/` (الوسائط)
دي دوال (Functions) بتشتغل في النص قبل ما الطلب يوصل للـ Route:
- **`authMiddleware.js`:** بياخد الـ Token اللي جاي من الفرونت إند ويفكه عشان يتأكد إن المستخدم ده حقيقي ومسموح له يشوف الداتا.
- **`errorHandler.js`:** بيمسك أي خطأ برمجي بيحصل في أي مكان ويرجعه للفرونت إند بشكل منظم (مثلاً: "الإيميل موجود بالفعل").

---

## 🔄 دورة حياة الطلب (Request Lifecycle)
لو الفرونت إند بعت طلب تسجيل دخول، السلسلة بتتم كالتالي:

1. **الفرونت إند** يبعت طلب `POST` لـ `/api/users/login` بالإيميل والباسورد.
2. **[server.js](file:///d:/sakina-backend-main/sakina-backend-main/server.js)** يستقبل الطلب ويوجهه لـ [userRoutes.js](file:///d:/sakina-backend-main/sakina-backend-main/routes/userRoutes.js).
3. روتر الـ `userRoutes` ياخد الإيميل والباسورد ويبعتهم لـ `userService.loginUser`.
4. الـ **`userService`** تدور على الإيميل في موديل الـ [User](file:///d:/sakina-backend-main/sakina-backend-main/services/userService.js#27-50)، ولو الباسورد صح تعمل `Token`.
5. السيرفر يرجع الـ Token للفرونت إند ويبدأ المستخدم رحلته في التطبيق.
