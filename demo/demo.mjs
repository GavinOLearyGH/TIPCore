import {mountProductHeader} from "../components/product-menu/product-menu.mjs";
import {registry} from "../registry/products.generated.mjs";
const root=document.querySelector("#product-header"),product=document.querySelector("#product"),environment=document.querySelector("#environment"),theme=document.querySelector("#theme");let mounted;
for(const p of registry.products.filter(p=>registry.menuProductIds.includes(p.id))){const option=document.createElement("option");option.value=p.id;option.textContent=p.name;product.append(option)}
product.value="tipdots";
function render(){mounted?.destroy();document.documentElement.dataset.tipTheme=theme.value;mounted=mountProductHeader(root,{currentId:product.value,environment:environment.value,homeHref:"#product"})}
product.addEventListener("change",()=>{theme.value=registry.products.find(p=>p.id===product.value).theme;render()});environment.addEventListener("change",render);theme.addEventListener("change",render);render();
