package products

import (
	"go.laravel.com/db"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/models"
)

type ProductInput struct {
	Name        string `json:"name"`
	Description string `json:"description"`
	Price       int64  `json:"price"`
	Quantity    int64  `json:"quantity"`
}

func (f *ProductInput) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Name, rule.Required, rule.Max(255)),
		rule.Field(&f.Description, rule.Max(1000)),
		rule.Field(&f.Price, rule.Required, rule.Min(0), rule.Max(100000000)),
		rule.Field(&f.Quantity, rule.Required, rule.Min(0), rule.Max(1000000)),
	)
}

func Index(r *web.Request) *web.Response {
	products, err := model.Query[models.Product]().OrderByDesc("id").Get(r)
	if err != nil {
		return web.Fail(err)
	}
	if products == nil {
		products = []models.Product{}
	}

	return inertia.Render("Products/Index", inertia.Props{"products": products})
}

func Store(r *web.Request) *web.Response {
	form, err := r.Validate[ProductInput]()
	if err != nil {
		return web.Fail(err)
	}

	product := models.Product{
		Name: form.Name, Description: form.Description,
		Price: form.Price, Quantity: form.Quantity,
	}
	if err := model.Create(r, &product); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "notice", "تمت إضافة المنتج بنجاح")
	return web.RedirectRoute("products.index")
}

func Update(r *web.Request) *web.Response {
	product, err := model.FromRoute[models.Product](r, "product")
	if err != nil {
		return web.Fail(err)
	}
	form, err := r.Validate[ProductInput]()
	if err != nil {
		return web.Fail(err)
	}

	if err := model.Update(r, &product, db.Values{
		"name": form.Name, "description": form.Description,
		"price": form.Price, "quantity": form.Quantity,
	}); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "notice", "تم تعديل المنتج بنجاح")
	return web.RedirectRoute("products.index")
}

func Destroy(r *web.Request) *web.Response {
	product, err := model.FromRoute[models.Product](r, "product")
	if err != nil {
		return web.Fail(err)
	}
	if err := model.Delete(r, &product); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "notice", "تم حذف المنتج")
	return web.RedirectRoute("products.index")
}
