import { Head, router, useForm, usePage } from '@inertiajs/react';
import { useRef, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';

interface Product {
    id: number;
    name: string;
    description: string;
    price: number;
    quantity: number;
}

interface Props {
    products: Product[];
}

const number = new Intl.NumberFormat('ar', { maximumFractionDigits: 0 });

export default function Index({ products }: Props) {
    const formSection = useRef<HTMLDivElement>(null);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [deletingId, setDeletingId] = useState<number | null>(null);
    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        name: '',
        description: '',
        price: '',
        quantity: '',
    });
    const notice = usePage().flash.notice;

    const totalQuantity = products.reduce((sum, product) => sum + product.quantity, 0);
    const totalValue = products.reduce((sum, product) => sum + product.price * product.quantity, 0);

    function edit(product: Product) {
        setEditingId(product.id);
        setData({
            name: product.name,
            description: product.description,
            price: String(product.price),
            quantity: String(product.quantity),
        });
        clearErrors();
        formSection.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    function cancelEdit() {
        setEditingId(null);
        reset();
        clearErrors();
    }

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (editingId === null) {
            post('/products', { onSuccess: () => reset(), preserveScroll: true });
            return;
        }
        put(`/products/${editingId}`, { onSuccess: cancelEdit, preserveScroll: true });
    }

    function destroy(product: Product) {
        if (!window.confirm(`هل تريد حذف «${product.name}»؟`)) return;
        setDeletingId(product.id);
        router.delete(`/products/${product.id}`, {
            preserveScroll: true,
            onFinish: () => setDeletingId(null),
        });
    }

    return (
        <div className="min-h-screen bg-[#f7f8fb] font-sans text-slate-900">
            <Head title="المنتجات" />
            <div className="border-b border-slate-200 bg-white">
                <header className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-5 sm:px-8">
                    <div className="flex items-center gap-3">
                        <div className="flex size-11 items-center justify-center rounded-2xl bg-indigo-600 text-lg font-bold text-white shadow-lg shadow-indigo-200">
                            P
                        </div>
                        <div>
                            <p className="text-base font-bold">مساحة المنتجات</p>
                            <p className="text-xs text-slate-500">Laravel for Go + Inertia + React</p>
                        </div>
                    </div>
                    <span className="rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                        تجربة CRUD
                    </span>
                </header>
            </div>

            <main className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
                <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <p className="mb-2 text-sm font-semibold text-indigo-600">لوحة التحكم</p>
                        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">إدارة المنتجات</h1>
                        <p className="mt-3 text-sm text-slate-500">أضف المنتجات وعدّل أسعارها وكمياتها من مكان واحد.</p>
                    </div>
                    <button
                        type="button"
                        onClick={() => formSection.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                        className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-100 transition hover:bg-indigo-700"
                    >
                        + إضافة منتج
                    </button>
                </div>

                {typeof notice === 'string' && (
                    <div
                        role="status"
                        className="mb-6 rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-3 text-sm text-emerald-800"
                    >
                        {notice}
                    </div>
                )}

                <section aria-label="ملخص المخزون" className="mb-8 grid gap-4 sm:grid-cols-3">
                    <Stat label="عدد المنتجات" value={number.format(products.length)} detail="منتج مسجّل" />
                    <Stat label="إجمالي القطع" value={number.format(totalQuantity)} detail="قطعة في المخزون" />
                    <Stat label="قيمة المخزون" value={number.format(totalValue)} detail="وحدة نقدية" />
                </section>

                <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
                    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
                            <div>
                                <h2 className="text-lg font-bold">قائمة المنتجات</h2>
                                <p className="mt-1 text-xs text-slate-500">كل المنتجات المسجلة حاليًا</p>
                            </div>
                            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                                {number.format(products.length)} منتج
                            </span>
                        </div>

                        {products.length === 0 ? (
                            <div className="px-6 py-20 text-center">
                                <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-2xl bg-indigo-50 text-3xl">
                                    📦
                                </div>
                                <h3 className="font-bold">لا توجد منتجات بعد</h3>
                                <p className="mt-2 text-sm text-slate-500">استخدم النموذج لإضافة أول منتج.</p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[620px] text-right text-sm">
                                    <thead className="bg-slate-50 text-xs font-semibold text-slate-500">
                                        <tr>
                                            <th className="px-6 py-4">المنتج</th>
                                            <th className="px-4 py-4">السعر</th>
                                            <th className="px-4 py-4">الكمية</th>
                                            <th className="px-6 py-4">الإجراءات</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {products.map((product) => (
                                            <tr key={product.id} className="hover:bg-slate-50/70">
                                                <td className="px-6 py-4">
                                                    <p className="font-semibold text-slate-900">{product.name}</p>
                                                    <p className="mt-1 max-w-xs truncate text-xs text-slate-500">
                                                        {product.description || 'بدون وصف'}
                                                    </p>
                                                </td>
                                                <td className="px-4 py-4 font-medium">
                                                    {number.format(product.price)}
                                                </td>
                                                <td className="px-4 py-4">
                                                    <span
                                                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${product.quantity > 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}
                                                    >
                                                        {product.quantity > 0
                                                            ? `${number.format(product.quantity)} قطعة`
                                                            : 'نفدت الكمية'}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex gap-2">
                                                        <button
                                                            type="button"
                                                            onClick={() => edit(product)}
                                                            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-indigo-200 hover:text-indigo-700"
                                                        >
                                                            تعديل
                                                        </button>
                                                        <button
                                                            type="button"
                                                            disabled={deletingId === product.id}
                                                            onClick={() => destroy(product)}
                                                            className="rounded-lg border border-red-100 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                                                        >
                                                            حذف
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </section>

                    <section
                        ref={formSection}
                        className="scroll-mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                    >
                        <div className="mb-6 border-b border-slate-100 pb-5">
                            <h2 className="text-lg font-bold">{editingId === null ? 'إضافة منتج' : 'تعديل المنتج'}</h2>
                            <p className="mt-1 text-xs text-slate-500">
                                {editingId === null
                                    ? 'املأ البيانات لحفظ منتج جديد.'
                                    : 'حدّث البيانات ثم احفظ التغييرات.'}
                            </p>
                        </div>
                        <form onSubmit={submit} className="space-y-5">
                            <Field id="name" label="اسم المنتج" error={errors.name}>
                                <input
                                    id="name"
                                    type="text"
                                    required
                                    maxLength={255}
                                    value={data.name}
                                    onChange={(event) => setData('name', event.target.value)}
                                    placeholder="مثال: لوحة مفاتيح"
                                    className="input"
                                />
                            </Field>
                            <Field id="description" label="الوصف" error={errors.description}>
                                <textarea
                                    id="description"
                                    rows={3}
                                    maxLength={1000}
                                    value={data.description}
                                    onChange={(event) => setData('description', event.target.value)}
                                    placeholder="وصف مختصر للمنتج"
                                    className="input resize-y"
                                />
                            </Field>
                            <div className="grid grid-cols-2 gap-3">
                                <Field id="price" label="السعر" error={errors.price}>
                                    <input
                                        id="price"
                                        type="number"
                                        required
                                        min="0"
                                        max="100000000"
                                        step="1"
                                        value={data.price}
                                        onChange={(event) => setData('price', event.target.value)}
                                        placeholder="0"
                                        className="input"
                                    />
                                </Field>
                                <Field id="quantity" label="الكمية" error={errors.quantity}>
                                    <input
                                        id="quantity"
                                        type="number"
                                        required
                                        min="0"
                                        max="1000000"
                                        step="1"
                                        value={data.quantity}
                                        onChange={(event) => setData('quantity', event.target.value)}
                                        placeholder="0"
                                        className="input"
                                    />
                                </Field>
                            </div>
                            <p className="text-xs text-slate-400">السعر يُحفظ كعدد صحيح بوحدة نقدية غير محددة.</p>
                            <div className="flex gap-2 pt-2">
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="flex-1 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
                                >
                                    {processing ? 'جارٍ الحفظ...' : editingId === null ? 'إضافة المنتج' : 'حفظ التعديلات'}
                                </button>
                                {editingId !== null && (
                                    <button
                                        type="button"
                                        onClick={cancelEdit}
                                        className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                                    >
                                        إلغاء
                                    </button>
                                )}
                            </div>
                        </form>
                    </section>
                </div>
            </main>
        </div>
    );
}

function Stat({ label, value, detail }: { label: string; value: string; detail: string }) {
    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-medium text-slate-500">{label}</p>
            <p className="mt-3 text-3xl font-bold tracking-tight">{value}</p>
            <p className="mt-1 text-xs text-slate-400">{detail}</p>
        </div>
    );
}

function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: ReactNode }) {
    return (
        <div>
            <label htmlFor={id} className="mb-2 block text-sm font-semibold text-slate-700">
                {label}
            </label>
            {children}
            {error && <p className="mt-1.5 text-xs text-red-600">{error}</p>}
        </div>
    );
}
