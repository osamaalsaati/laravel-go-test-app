package routes

import (
	"net/http"

	"go.laravel.com/config"
	"go.laravel.com/routing"
	"go.laravel.com/web"

	"app/handlers/products"
)

func Web(route *routing.Router, cfg *config.Config) {
	route.Get("/", products.Index)
	route.Resource("products", routing.Resource{
		Index:   products.Index,
		Store:   products.Store,
		Update:  products.Update,
		Destroy: products.Destroy,
	})

	route.Fallback(func(*web.Request) *web.Response {
		return web.Abort(http.StatusNotFound)
	})
}
