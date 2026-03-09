const cl = console.log;
const postcontainer = document.getElementById('postcontainer')
const titlecontrol = document.getElementById('title')
const bodycontrol = document.getElementById('body')
const userIdcontrol = document.getElementById('userId')
const PostForm = document.getElementById('PostForm')
const spinner = document.getElementById('spinner')
const updatepostbtn = document.getElementById('updatepostbtn')
const addpostbtn = document.getElementById('addpostbtn')


const BASE_URL = `https://jsonplaceholder.typicode.com`;

const POSTS_URL = `${BASE_URL}/posts`;

let PostArr = []

function snackbar(msg,icon){
    Swal.fire({
        title : msg,
        icon : icon,
        timer : 3000
    })
}


// READ

 function createpostcard(arr){
    let result = '';
    for(let i = arr.length - 1; i >= 0; i--){
        result += ` <div class="col-md-4 mb-4" id="${arr[i].id}">
                <div class="card">
                    <div class="card-header">
                        <h3>${arr[i].title}</h3>
                    </div>
                    <div class="card-body">
                        <p class="m-0">${arr[i].body}</p>
                    </div>
                    <div class="card-footer d-flex justify-content-between">
                        <button  onclick="onEdit(this)" class="btn btn-outline-primary btn-sm">Edit</button>
                         <button onclick="onRemove(this)" class="btn btn-outline-danger btn-sm">Remove</button>

                    </div>
                </div>

            </div>`
            postcontainer.innerHTML = result;
    }
}
fetchBlog()

function fetchBlog(){
//xmlHttpRequest(callbacks) or fetch(promise)
spinner.classList.remove('d-none')
//1. create a instance/object xmlHttpRequest
let xhr = new XMLHttpRequest;

// 2. configuration
//bydefault 3rd value of argument is true

xhr.open('GET',POSTS_URL,true);

//send request to server(success,fail)
xhr.send();

//we get the response for server(success/fail)
xhr.onload = function (){
    cl(xhr.status)
    cl(xhr.response)
    if(xhr.status >= 200 && xhr.status <= 299){
        let PostArr = JSON.parse(xhr.response)
        createpostcard(PostArr);
        spinner.classList.add('d-none')
    }else{
        cl(`something went wrong !!!`)
        spinner.classList.add('d-none')
    }

}
}


// CREATE

function onpostsubmit(eve){
    eve.preventDefault();
    //get post_Obj form form-control
    let POST_OBJ = {
        title : titlecontrol.value,
        body : bodycontrol.value,
        userId : userIdcontrol.value

    }
    cl(POST_OBJ);

    //API call to send POST_OBJ to server side
     spinner.classList.remove('d-none')
    let xhr = new XMLHttpRequest();

    xhr.open("POST",POSTS_URL,true)

    xhr.send(JSON.stringify(POST_OBJ))

    xhr.onload = function(){
        if(xhr.status >= 200 && xhr.status <= 299){
            PostForm.reset()
            let  res = JSON.parse(xhr.response)
            let col = document.createElement('div')
            col.className = 'col-md-4 mb-4'
            col.id = res.id
            col.innerHTML = ` <div class="card">
                    <div class="card-header">
                        <h3>${POST_OBJ.title}</h3>
                    </div>
                    <div class="card-body">
                        <p class="m-0">${POST_OBJ.body}</p>
                    </div>
                    <div class="card-footer d-flex justify-content-between">
                        <button onclick="onEdit(this)" class="btn btn-outline-primary btn-sm">Edit</button>
                         <button onclick="onRemove(this)" class="btn btn-outline-danger btn-sm">Remove</button>

                    </div>
                </div>

            </div> `
            // If API call is successfull
          //then create a new post card for the new blog in UI
          //create card and prepend it in postcontainer

            postcontainer.prepend(col)
            spinner.classList.add('d-none')
            snackbar(`The  new Post With Id ${res.id} is Added Succefully !!`,'success')

            //else show error msg in snackbar
        }else{
           snackbar(`something went wrong`,'error')
             spinner.classList.add('d-none')
        }


    }
    

    //else show error msg in snackbar
}


// EDIT


function onEdit(ele){
    let EDIT_ID = ele.closest('.col-md-4').id
    localStorage.setItem('EDIT_ID',EDIT_ID)
    let EDIT_URL = `${BASE_URL}/posts/${EDIT_ID}`
    spinner.classList.remove('d-none')

    let xhr = new XMLHttpRequest();

    xhr.open('GET',EDIT_URL,true)

    xhr.send(null)

    xhr.onload = function(){
        if(xhr.status >= 200 && xhr.status < 300){
            let POST_OBJ = JSON.parse(xhr.response)
            titlecontrol.value = POST_OBJ.title;
            bodycontrol.value = POST_OBJ.body;
            userIdcontrol.value = POST_OBJ.userId;

            updatepostbtn.classList.remove('d-none')
            addpostbtn.classList.add('d-none')
            
            spinner.classList.add('d-none')
            snackbar(`The Post with id ${EDIT_ID} is patched successfully !!`,'success')
        }else{
            spinner.classList.add('d-none')

        }
    }
}

function onpostupdate(){
    
     //GET UPDATED_ID(EDIT_ID)
    let UPDATED_ID = localStorage.getItem('EDIT_ID')
    //GET UPDATED OBJECT
    let UPDATED_OBJ ={
        title : titlecontrol.value,
        body : bodycontrol.value,
        userId : userIdcontrol.value,
        id : UPDATED_ID
    }
    let UPDATED_URL = `${BASE_URL}/posts/${UPDATED_ID}`
   
    //API CALL
    let xhr = new XMLHttpRequest()

    xhr.open('PATCH',UPDATED_URL,true)

    xhr.send(JSON.stringify(UPDATED_OBJ))

    xhr.onload = function (){
        if(xhr.status >= 200 && xhr.status <= 299){
            let res = JSON.parse(xhr.response)

            PostForm.reset();
            let col = document.getElementById(UPDATED_ID)
            let h3 = col.querySelector('.card-header h3')
            let p = col.querySelector('.card-body p')

            h3.innerText =UPDATED_OBJ.title
            p.innerText = UPDATED_OBJ.body

            updatepostbtn.classList.add('d-none')
            addpostbtn.classList.remove('d-none')

            //spinner hide
            spinner.classList.add('d-none')
            snackbar(`The New post with id ${UPDATED_ID} is Updated Successfully !!! `,'success')

        }else{
            //spinner hide
            spinner.classList.add('d-none')
        }
    }
}

// REMOVE

function onRemove(ele){
    Swal.fire({
        title : 'Are You Sure , You Want to remove this post ?',
        showCancelButton : true,
        confirmButtonText : 'Remove'
    }).then(result =>{
        cl(result)
        if(result.isConfirmed){
            let REMOVE_ID = ele.closest('.col-md-4').id
            let REMOVE_URL = `${BASE_URL}/posts/${REMOVE_ID}`

            spinner.classList.remove('d-none')

            let xhr = new XMLHttpRequest();

            xhr.open('DELETE',REMOVE_URL,true)
            xhr.send()

            xhr.onload = function (){
                if(xhr.status >= 200 && xhr.status <=299){
                    //obj is removed from DB
                    ele.closest('.col-md-4').remove()
                    snackbar(`the post with id ${REMOVE_ID }is removed successfully !!!`,'success')
                    //spinner hide
                    spinner.classList.add('d-none')

                }else{
                    snackbar(`something went wrong!!!`)
                    //spinner hide
                    spinner.classList.add('d-none')
                }


            }
        }
    })

}

updatepostbtn.addEventListener('click',onpostupdate)

PostForm.addEventListener('submit',onpostsubmit)