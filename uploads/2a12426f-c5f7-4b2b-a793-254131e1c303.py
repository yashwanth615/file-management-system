#f-string literals
person = "yashwanth"
#older method
print("my name is {}".format(person))
print(f"my names is {person}")
d={'a':123,'b': 456}
l=[1,2,3]
print(f"my number {d['a']}")
print(f"my number {l[1]}")
library = [('Author', 'Topic', 'Pages'), ('Twain', 'Rafting', 601), ('Feynman', 'Physics', 95), ('Hamilton', 'Mythology', 144)]
print(library)
for book in library:
	print(book)
for book in library:
	print(f"author is {book[0]}")
#tuple unpacking
for author,topic,pages in library:
	print(f"Author is {author}")
	print(f"topic is {topic}")
	print(f"pages are{pages}")
for author,topic,pages in library:
	print(f"{author} {topic} {pages}")
#the formatting is sloppy to overcome the it we do the following
for author,topic,pages in library:
	print(f"{author:{10}} {topic:{10}} {pages:->{10}}")
from datetime import datetime
today = datetime(year=2019,month=2,day=28)
print(f"{today:%B %d, %Y}")
#strf.org for date commands
myfile=open('test.txt')
print(myfile)
print(myfile.read())
print(myfile.read())
#we can't call the read function on the files multiple times to fix it we do as follows
print(myfile.seek(0))
print(myfile.read())
print(myfile.seek(0))
content = myfile.read()
print(content)
myfile.close()
'''
the read operation ususally takes the entire text and copys it aa s single string it woulc be covinient if if 
could be able to iterate through each line so that the operations we make will be more convienient we have a method called read lines which 
makes each line as an individual item in the list and each item ends with a \n character
'''
myfile=open('test.txt')
mylines=myfile.readlines()
print(mylines)
myfile.seek(0)
#iterating through each line 
for line in mylines:
	print(line.split()[0])
#the open function usually on the default mode of read
myfile.close()
myfile=open('test.txt','w+')
#the w and the w+ method completely deletes the text and over writes the the newly written text
#demonstration of the write operation
print(myfile.read())
#after running the above command we see there is a empty space it is beacause we have opened it with the w+ method
myfile.write('hello im yashwanth')
myfile.seek(0)
print(myfile.read())
#appending into a file keeps the old information and add the new information entered
myfile.close()
#while opening a file with append mode if we try to open a file which does'nt exist then it creates a new file
myfile = open('newfile.txt','a+') 
myfile.write('\noi dont ya worry daddy is home')
myfile.close()
newfile=open('newfile.txt')
print(newfile.read())
newfile.close()
myfile=open('newfile.txt',mode='a+')
myfile.write('\nthis is a added line,because I used a+ mode')
myfile.seek(0)
print(myfile.read())
myfile.close()
#alternative method this method closes the file automatically afeter block of the code finished executing
with open('newfile.txt','r') as mynewfile:
	mylines= mynewfile.readline()
	print(mylines)